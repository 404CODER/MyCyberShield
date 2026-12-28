import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import zlib from 'node:zlib';
import * as cheerio from 'cheerio';
import type {
  ExtractedFormInfo,
  ExtractedLinkInfo,
  WebsiteInspectionResult,
} from '../utils/threatEngine.ts';
import { inspectUrlSyntax } from '../utils/security.ts';

export type InspectionStage =
  | 'url_validation'
  | 'dns_check'
  | 'html_retrieval'
  | 'content_analysis'
  | 'results';

export type InspectionOutcome =
  | 'accessible'
  | 'completed'
  | 'blocked_403'
  | 'auth_required_401'
  | 'unavailable'
  | 'timeout';

export type InspectionErrorCode =
  | 'INVALID_URL'
  | 'BLOCKED_DESTINATION'
  | 'DNS_FAILED'
  | 'DNS_TIMEOUT'
  | 'CONNECTION_ERROR'
  | 'TLS_ERROR'
  | 'TOO_MANY_REDIRECTS'
  | 'BAD_REDIRECT'
  | 'HTTP_ERROR'
  | 'UNSUPPORTED_CONTENT_TYPE'
  | 'RESPONSE_TOO_LARGE'
  | 'TIMEOUT';

export function classifyInspectionOutcome(
  code: InspectionErrorCode,
  httpStatus?: number
): InspectionOutcome {
  if (httpStatus === 403) return 'blocked_403';
  if (httpStatus === 401) return 'auth_required_401';
  if (code === 'TIMEOUT' || code === 'DNS_TIMEOUT') return 'timeout';
  return 'unavailable';
}

export class WebsiteInspectionError extends Error {
  readonly code: InspectionErrorCode;
  readonly outcome: InspectionOutcome;
  readonly stage: InspectionStage;
  readonly retryable: boolean;
  readonly httpStatus?: number;
  readonly statusHint: 400 | 502 | 504;

  constructor(options: {
    message: string;
    code: InspectionErrorCode;
    outcome?: InspectionOutcome;
    stage: InspectionStage;
    retryable: boolean;
    httpStatus?: number;
    statusHint?: 400 | 502 | 504;
  }) {
    super(options.message);
    this.name = 'WebsiteInspectionError';
    this.code = options.code;
    this.outcome = options.outcome ?? classifyInspectionOutcome(options.code, options.httpStatus);
    this.stage = options.stage;
    this.retryable = options.retryable;
    this.httpStatus = options.httpStatus;
    this.statusHint =
      options.statusHint ??
      (options.code === 'TIMEOUT' || options.code === 'DNS_TIMEOUT'
        ? 504
        : options.code === 'INVALID_URL' || options.code === 'BLOCKED_DESTINATION'
        ? 400
        : 502);
  }
}

export interface InspectWebsiteOptions {
  timeoutMs?: number;
  maxRedirects?: number;
  maxBytes?: number;
  signal?: AbortSignal;
  onStage?: (
    stage: InspectionStage,
    message: string,
    meta?: { outcome?: InspectionOutcome; httpStatus?: number }
  ) => void;
}

export interface ValidatedResolvedAddress {
  address: string;
  family: 4 | 6;
}

const DEFAULT_TOTAL_TIMEOUT_MS = 12_000;
const MAX_TOTAL_TIMEOUT_MS = 15_000;
const MAX_DNS_TIMEOUT_MS = 4_000;
const DEFAULT_MAX_REDIRECTS = 5;
const MAX_RESPONSE_BYTES = 512 * 1024; // 512 KB cap
const MAX_TEXT_PREVIEW_CHARS = 6_000;
const MAX_LINKS_RETURNED = 40;
const MAX_FORMS_RETURNED = 15;
const ALLOWED_PORTS = new Set(['', '80', '443']);

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata',
  'metadata.goog',
  'ip6-localhost',
  'ip6-loopback',
]);

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b, c] = parts;
  if (a === 0) return true; // 0.0.0.0/8 unspecified
  if (a === 10) return true; // 10.0.0.0/8 private
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 carrier-grade NAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // 192.0.0.0/24 & TEST-NET-1
  if (a === 192 && b === 0) return true; // 192.0.0.0/24 reserved
  if (a === 192 && b === 88 && c === 99) return true; // 192.88.99.0/24 deprecated 6to4 relay
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 benchmarking
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 TEST-NET-3
  if (a >= 224) return true; // multicast & reserved (224.0.0.0/3)
  return false;
}

function expandIpv6ToHextets(rawIp: string): number[] | null {
  let ip = rawIp.split('%')[0].toLowerCase();
  if (!ip) return null;

  // Handle trailing dotted IPv4 segment (e.g., ::ffff:127.0.0.1)
  const lastColon = ip.lastIndexOf(':');
  if (lastColon !== -1 && ip.includes('.')) {
    const ipv4Part = ip.slice(lastColon + 1);
    if (net.isIP(ipv4Part) !== 4) return null;
    const octets = ipv4Part.split('.').map(Number);
    const high = ((octets[0] << 8) | octets[1]).toString(16);
    const low = ((octets[2] << 8) | octets[3]).toString(16);
    ip = `${ip.slice(0, lastColon + 1)}${high}:${low}`;
  }

  const halves = ip.split('::');
  if (halves.length > 2) return null;

  const left = halves[0] ? halves[0].split(':').filter(Boolean) : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':').filter(Boolean) : [];

  let fullGroups: string[];
  if (halves.length === 2) {
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    fullGroups = [...left, ...Array(missing).fill('0'), ...right];
  } else {
    fullGroups = left;
  }

  if (fullGroups.length !== 8) return null;
  const hextets = fullGroups.map((g) => {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return NaN;
    return parseInt(g, 16);
  });
  if (hextets.some((h) => !Number.isInteger(h) || h < 0 || h > 0xffff)) return null;
  return hextets;
}

export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = String(rawIp || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!ip) return true;

  const ipWithoutZone = ip.split('%')[0];
  const ipType = net.isIP(ipWithoutZone);
  if (ipType === 4) {
    return isBlockedIpv4(ipWithoutZone);
  }
  if (ipType === 6) {
    const h = expandIpv6ToHextets(ipWithoutZone);
    if (!h) return true;

    const allZeroPrefix6 = h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0;

    // :: (unspecified) and ::1 (loopback)
    if (allZeroPrefix6 && h[5] === 0 && h[6] === 0 && (h[7] === 0 || h[7] === 1)) {
      return true;
    }
    // ::/96 deprecated IPv4-compatible IPv6 addresses
    if (allZeroPrefix6 && h[5] === 0) {
      return true;
    }
    // ::ffff:0:0/96 IPv4-mapped IPv6 addresses (dotted or hex form)
    if (allZeroPrefix6 && h[5] === 0xffff) {
      const mappedIpv4 = `${h[6] >> 8}.${h[6] & 0xff}.${h[7] >> 8}.${h[7] & 0xff}`;
      return isBlockedIpv4(mappedIpv4);
    }
    // fc00::/7 unique local addresses
    if ((h[0] & 0xfe00) === 0xfc00) return true;
    // fe80::/10 link-local addresses
    if ((h[0] & 0xffc0) === 0xfe80) return true;
    // fec0::/10 deprecated site-local addresses
    if ((h[0] & 0xffc0) === 0xfec0) return true;
    // ff00::/8 multicast
    if ((h[0] & 0xff00) === 0xff00) return true;
    // 100::/64 discard-only
    if (h[0] === 0x0100 && h[1] === 0 && h[2] === 0 && h[3] === 0) return true;
    // 64:ff9b::/96 and 64:ff9b:1::/48 NAT64
    if (h[0] === 0x0064 && h[1] === 0xff9b && (h[2] === 0 || h[2] === 1)) return true;
    // 2001:db8::/32 documentation
    if (h[0] === 0x2001 && h[1] === 0x0db8) return true;
    // 2001::/32 Teredo tunneling
    if (h[0] === 0x2001 && h[1] === 0x0000) return true;
    // 2002::/16 6to4 tunneling
    if (h[0] === 0x2002) return true;

    return false;
  }
  return true;
}

function getRemainingMs(deadlineAt: number): number {
  return deadlineAt - Date.now();
}

function assertNotAborted(deadlineAt: number, signal?: AbortSignal, stage: InspectionStage = 'html_retrieval'): void {
  if (signal?.aborted) {
    throw new WebsiteInspectionError({
      message: 'Inspection was cancelled or exceeded the 15-second limit.',
      code: 'TIMEOUT',
      stage,
      retryable: true,
    });
  }
  if (getRemainingMs(deadlineAt) <= 0) {
    throw new WebsiteInspectionError({
      message: 'Website inspection timed out before completing (15-second limit reached).',
      code: 'TIMEOUT',
      stage,
      retryable: true,
    });
  }
}

export function validateSafePublicUrlSyntax(rawUrl: string): URL {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed || trimmed.length > 500) {
    throw new WebsiteInspectionError({
      message: 'Please enter a valid web URL (maximum 500 characters).',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    throw new WebsiteInspectionError({
      message: 'The submitted URL contains invalid control characters.',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }

  if (/^(javascript|data|vbscript|file|mailto|tel|blob):/i.test(trimmed)) {
    throw new WebsiteInspectionError({
      message: 'Only HTTP and HTTPS public web addresses can be inspected.',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }

  let parsed: URL;
  try {
    const hasExplicitScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
    parsed = new URL(hasExplicitScheme ? trimmed : `https://${trimmed}`);
  } catch {
    throw new WebsiteInspectionError({
      message: 'The submitted text is not a valid web URL.',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new WebsiteInspectionError({
      message: 'Only HTTP and HTTPS public web addresses can be inspected.',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }
  if (parsed.username || parsed.password) {
    throw new WebsiteInspectionError({
      message: 'URLs containing embedded username/password credentials are blocked.',
      code: 'BLOCKED_DESTINATION',
      stage: 'url_validation',
      retryable: false,
    });
  }
  if (!ALLOWED_PORTS.has(parsed.port)) {
    throw new WebsiteInspectionError({
      message: `Non-standard port (${parsed.port}) is blocked. Only standard HTTP (80) and HTTPS (443) websites can be inspected.`,
      code: 'BLOCKED_DESTINATION',
      stage: 'url_validation',
      retryable: false,
    });
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) {
    throw new WebsiteInspectionError({
      message: 'The submitted URL is missing a valid hostname.',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost') ||
    host.endsWith('.home.arpa')
  ) {
    throw new WebsiteInspectionError({
      message: 'Private, local, and internal network addresses cannot be inspected.',
      code: 'BLOCKED_DESTINATION',
      stage: 'url_validation',
      retryable: false,
    });
  }

  if (net.isIP(host) === 0 && !host.includes('.')) {
    throw new WebsiteInspectionError({
      message: 'Please enter a complete public domain name or web URL (for example, https://example.com).',
      code: 'INVALID_URL',
      stage: 'url_validation',
      retryable: false,
    });
  }

  if (net.isIP(host) !== 0 && isBlockedIpAddress(host)) {
    throw new WebsiteInspectionError({
      message: 'Private, loopback, and reserved IP addresses cannot be inspected.',
      code: 'BLOCKED_DESTINATION',
      stage: 'url_validation',
      retryable: false,
    });
  }

  return parsed;
}

async function resolveAndValidateHost(
  host: string,
  deadlineAt: number,
  signal?: AbortSignal
): Promise<ValidatedResolvedAddress[]> {
  assertNotAborted(deadlineAt, signal, 'dns_check');

  const literalFamily = net.isIP(host);
  if (literalFamily === 4 || literalFamily === 6) {
    if (isBlockedIpAddress(host)) {
      throw new WebsiteInspectionError({
        message: 'Private, loopback, and reserved IP addresses cannot be inspected.',
        code: 'BLOCKED_DESTINATION',
        stage: 'dns_check',
        retryable: false,
      });
    }
    return [{ address: host, family: literalFamily }];
  }

  const dnsTimeoutMs = Math.max(250, Math.min(MAX_DNS_TIMEOUT_MS, getRemainingMs(deadlineAt)));
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;

  let records: Array<{ address: string; family: number }>;
  try {
    records = await Promise.race([
      dns.lookup(host, { all: true, verbatim: true }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new WebsiteInspectionError({
              message: 'DNS lookup timed out while verifying the website domain.',
              code: 'DNS_TIMEOUT',
              stage: 'dns_check',
              retryable: true,
            })
          );
        }, dnsTimeoutMs);
      }),
      ...(signal
        ? [
            new Promise<never>((_, reject) => {
              onAbort = () =>
                reject(
                  new WebsiteInspectionError({
                    message: 'Inspection was cancelled during DNS checks.',
                    code: 'TIMEOUT',
                    stage: 'dns_check',
                    retryable: true,
                  })
                );
              signal.addEventListener('abort', onAbort, { once: true });
            }),
          ]
        : []),
    ]);
  } catch (err: unknown) {
    if (err instanceof WebsiteInspectionError) throw err;
    const nodeErr = err as { code?: string };
    if (nodeErr?.code === 'ENOTFOUND' || nodeErr?.code === 'EAI_AGAIN' || nodeErr?.code === 'ENODATA') {
      throw new WebsiteInspectionError({
        message: 'Could not resolve this domain name. It may not exist, may be offline, or DNS may be unreachable.',
        code: 'DNS_FAILED',
        stage: 'dns_check',
        retryable: nodeErr?.code === 'EAI_AGAIN',
      });
    }
    throw new WebsiteInspectionError({
      message: 'Could not verify the domain DNS records right now. Check spelling or retry shortly.',
      code: 'DNS_FAILED',
      stage: 'dns_check',
      retryable: true,
    });
  } finally {
    if (timer) clearTimeout(timer);
    if (signal && onAbort) signal.removeEventListener('abort', onAbort);
  }

  if (!records || records.length === 0) {
    throw new WebsiteInspectionError({
      message: 'Domain name did not resolve to any public address.',
      code: 'DNS_FAILED',
      stage: 'dns_check',
      retryable: false,
    });
  }

  const validated: ValidatedResolvedAddress[] = [];
  for (const record of records) {
    if (isBlockedIpAddress(record.address)) {
      throw new WebsiteInspectionError({
        message: 'Blocked destination: domain resolves to a private, loopback, or reserved IP address.',
        code: 'BLOCKED_DESTINATION',
        stage: 'dns_check',
        retryable: false,
      });
    }
    if (record.family === 4 || record.family === 6) {
      validated.push({ address: record.address, family: record.family });
    }
  }

  if (validated.length === 0) {
    throw new WebsiteInspectionError({
      message: 'Domain name did not resolve to a supported public IP address.',
      code: 'DNS_FAILED',
      stage: 'dns_check',
      retryable: false,
    });
  }

  // Prefer IPv4 first among validated public addresses for reliable container egress
  validated.sort((a, b) => (a.family === b.family ? 0 : a.family === 4 ? -1 : 1));
  return validated;
}

export async function validateSafePublicTarget(rawUrl: string): Promise<URL> {
  const parsed = validateSafePublicUrlSyntax(rawUrl);
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  const deadlineAt = Date.now() + MAX_DNS_TIMEOUT_MS;
  await resolveAndValidateHost(host, deadlineAt);
  return parsed;
}

function classifyNetworkError(err: unknown): WebsiteInspectionError {
  if (err instanceof WebsiteInspectionError) return err;
  const e = err as { code?: string; message?: string };
  const code = e?.code || '';

  if (code === 'ETIMEDOUT' || code === 'ESOCKETTIMEDOUT' || code === 'ABORT_ERR') {
    return new WebsiteInspectionError({
      message: 'Website took too long to respond and timed out.',
      code: 'TIMEOUT',
      stage: 'html_retrieval',
      retryable: true,
    });
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
    return new WebsiteInspectionError({
      message: 'Could not reach the domain name server for this website.',
      code: 'DNS_FAILED',
      stage: 'dns_check',
      retryable: code === 'EAI_AGAIN',
    });
  }
  if (
    code === 'ERR_TLS_CERT_ALTNAME_INVALID' ||
    code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
    code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
    code === 'SELF_SIGNED_CERT_IN_CHAIN' ||
    code === 'CERT_HAS_EXPIRED' ||
    code.startsWith('ERR_SSL_') ||
    code.startsWith('ERR_TLS_')
  ) {
    return new WebsiteInspectionError({
      message: 'Secure TLS/HTTPS verification failed for this website. Its certificate could not be trusted.',
      code: 'TLS_ERROR',
      stage: 'html_retrieval',
      retryable: false,
    });
  }
  if (
    code === 'ECONNREFUSED' ||
    code === 'ECONNRESET' ||
    code === 'EHOSTUNREACH' ||
    code === 'ENETUNREACH' ||
    code === 'EPIPE'
  ) {
    return new WebsiteInspectionError({
      message: 'Could not establish a connection to the website (connection refused or dropped).',
      code: 'CONNECTION_ERROR',
      stage: 'html_retrieval',
      retryable: true,
    });
  }
  return new WebsiteInspectionError({
    message: 'Could not retrieve the webpage from the remote host.',
    code: 'CONNECTION_ERROR',
    stage: 'html_retrieval',
    retryable: true,
  });
}

function describeHttpError(statusCode: number): WebsiteInspectionError {
  if (statusCode === 403) {
    return new WebsiteInspectionError({
      message:
        'This website blocked automated inspection. Its content could not be verified. This does not automatically mean the website is malicious.',
      code: 'HTTP_ERROR',
      outcome: 'blocked_403',
      stage: 'html_retrieval',
      httpStatus: 403,
      retryable: true,
    });
  }
  if (statusCode === 401) {
    return new WebsiteInspectionError({
      message:
        'This website requires authentication before its content can be viewed (HTTP 401). CyberShield does not bypass logins, and this does not mean the website is malicious.',
      code: 'HTTP_ERROR',
      outcome: 'auth_required_401',
      stage: 'html_retrieval',
      httpStatus: 401,
      retryable: true,
    });
  }
  if (statusCode === 404 || statusCode === 410) {
    return new WebsiteInspectionError({
      message: `Website unavailable — the requested page was not found on the remote server (HTTP ${statusCode}). Status codes alone do not confirm whether a website is safe or malicious.`,
      code: 'HTTP_ERROR',
      outcome: 'unavailable',
      stage: 'html_retrieval',
      httpStatus: statusCode,
      retryable: false,
    });
  }
  if (statusCode === 429) {
    return new WebsiteInspectionError({
      message:
        'Website unavailable — the remote server rate-limited automated requests (HTTP 429). Please wait and retry. This does not mean the website is malicious.',
      code: 'HTTP_ERROR',
      outcome: 'unavailable',
      stage: 'html_retrieval',
      httpStatus: statusCode,
      retryable: true,
    });
  }
  if (statusCode >= 500) {
    return new WebsiteInspectionError({
      message: `Website unavailable — the remote server returned an error (HTTP ${statusCode}). Status codes alone do not confirm whether a website is safe or malicious.`,
      code: 'HTTP_ERROR',
      outcome: 'unavailable',
      stage: 'html_retrieval',
      httpStatus: statusCode,
      retryable: true,
    });
  }
  return new WebsiteInspectionError({
    message: `Website unavailable — the remote server declined the request (HTTP ${statusCode}). Status codes alone do not confirm whether a website is safe or malicious.`,
    code: 'HTTP_ERROR',
    outcome: 'unavailable',
    stage: 'html_retrieval',
    httpStatus: statusCode,
    retryable: statusCode === 408,
  });
}

interface RawHopResponse {
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  bodyText: string;
  bytesRead: number;
  truncated: boolean;
}

function fetchHopPinned(
  targetUrl: URL,
  pinned: ValidatedResolvedAddress,
  deadlineAt: number,
  maxBytes: number,
  signal?: AbortSignal,
  onAccessible?: (statusCode: number) => void
): Promise<RawHopResponse> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let req: http.ClientRequest | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (signal && onAbort) signal.removeEventListener('abort', onAbort);
      fn();
    };

    const failWith = (err: WebsiteInspectionError) => {
      finish(() => {
        if (req && !req.destroyed) req.destroy();
        reject(err);
      });
    };

    const remainingMs = getRemainingMs(deadlineAt);
    if (remainingMs <= 0) {
      failWith(
        new WebsiteInspectionError({
          message: 'Website inspection timed out before fetching HTML.',
          code: 'TIMEOUT',
          stage: 'html_retrieval',
          retryable: true,
        })
      );
      return;
    }

    const onAbort = () => {
      failWith(
        new WebsiteInspectionError({
          message: 'Inspection was cancelled or exceeded the time limit.',
          code: 'TIMEOUT',
          stage: 'html_retrieval',
          retryable: true,
        })
      );
    };

    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener('abort', onAbort, { once: true });

    timer = setTimeout(() => {
      failWith(
        new WebsiteInspectionError({
          message: 'Website took too long to respond and exceeded the time limit.',
          code: 'TIMEOUT',
          stage: 'html_retrieval',
          retryable: true,
        })
      );
    }, remainingMs);

    const isHttps = targetUrl.protocol === 'https:';
    const hostHeader = targetUrl.hostname;
    const pathAndQuery = `${targetUrl.pathname || '/'}${targetUrl.search || ''}`;
    const port = targetUrl.port ? Number(targetUrl.port) : isHttps ? 443 : 80;

    // Pin connection strictly to the already-validated public IP (prevents DNS rebinding)
    const pinnedLookup: net.LookupFunction = (_hostname, options, callback) => {
      if (isBlockedIpAddress(pinned.address)) {
        callback(new Error('Blocked IP destination'), '', 4);
        return;
      }
      if (options && typeof options === 'object' && options.all) {
        callback(null, [{ address: pinned.address, family: pinned.family }]);
        return;
      }
      callback(null, pinned.address, pinned.family);
    };

    const requestOptions: https.RequestOptions = {
      protocol: targetUrl.protocol,
      hostname: targetUrl.hostname.replace(/^\[|\]$/g, ''),
      port,
      path: pathAndQuery,
      method: 'GET',
      agent: false,
      lookup: pinnedLookup,
      headers: {
        Host: targetUrl.port ? `${hostHeader}:${targetUrl.port}` : hostHeader,
        'User-Agent': 'CyberShield-SafetyInspector/1.0 (Read-Only Content Preview)',
        Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9',
        'Accept-Encoding': 'identity',
        Connection: 'close',
      },
      ...(isHttps
        ? {
            servername:
              net.isIP(targetUrl.hostname.replace(/^\[|\]$/g, '')) === 0
                ? targetUrl.hostname
                : undefined,
            rejectUnauthorized: true,
          }
        : {}),
    };

    const transport = isHttps ? https : http;
    try {
      req = transport.request(requestOptions, (res) => {
        const statusCode = res.statusCode ?? 0;
        const headers = res.headers;

        // For redirects, drain/destroy immediately without buffering body
        if (statusCode >= 300 && statusCode < 400) {
          res.resume();
          finish(() =>
            resolve({
              statusCode,
              headers,
              bodyText: '',
              bytesRead: 0,
              truncated: false,
            })
          );
          return;
        }

        // Surface HTTP error statuses explicitly instead of treating error pages as valid inspections
        if (statusCode < 200 || statusCode >= 400) {
          res.resume();
          failWith(describeHttpError(statusCode));
          return;
        }

        const contentType = String(headers['content-type'] || '').toLowerCase();
        const isHtml = contentType.includes('text/html') || contentType.includes('application/xhtml');
        const isPlain = contentType.includes('text/plain');
        if (!isHtml && !isPlain) {
          res.destroy();
          failWith(
            new WebsiteInspectionError({
              message: `Only HTML and plain-text pages can be previewed (received "${contentType || 'unknown'}"). Binary files are never downloaded.`,
              code: 'UNSUPPORTED_CONTENT_TYPE',
              stage: 'html_retrieval',
              retryable: false,
            })
          );
          return;
        }

        // Emit accessible status when remote server accepts request with readable text/HTML
        onAccessible?.(statusCode);

        const contentLengthHeader = Number(headers['content-length'] || '0');
        if (Number.isFinite(contentLengthHeader) && contentLengthHeader > maxBytes * 4) {
          res.destroy();
          failWith(
            new WebsiteInspectionError({
              message: 'Response is too large for safe read-only preview.',
              code: 'RESPONSE_TOO_LARGE',
              stage: 'html_retrieval',
              retryable: false,
            })
          );
          return;
        }

        const encoding = String(headers['content-encoding'] || '').toLowerCase().trim();
        let stream: NodeJS.ReadableStream = res;
        let decompressor: zlib.Gunzip | zlib.Inflate | zlib.BrotliDecompress | undefined;
        if (encoding === 'gzip' || encoding === 'x-gzip') {
          decompressor = zlib.createGunzip({ maxOutputLength: maxBytes + 65536 });
          stream = res.pipe(decompressor);
        } else if (encoding === 'deflate') {
          decompressor = zlib.createInflate({ maxOutputLength: maxBytes + 65536 });
          stream = res.pipe(decompressor);
        } else if (encoding === 'br') {
          decompressor = zlib.createBrotliDecompress({ maxOutputLength: maxBytes + 65536 });
          stream = res.pipe(decompressor);
        } else if (encoding && encoding !== 'identity') {
          res.destroy();
          failWith(
            new WebsiteInspectionError({
              message: `Unsupported response encoding ("${encoding}").`,
              code: 'UNSUPPORTED_CONTENT_TYPE',
              stage: 'html_retrieval',
              retryable: false,
            })
          );
          return;
        }

        const chunks: Buffer[] = [];
        let bytesRead = 0;
        let truncated = false;

        stream.on('data', (chunk: Buffer | string) => {
          if (settled) return;
          const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
          if (bytesRead + buf.byteLength > maxBytes) {
            const remaining = Math.max(0, maxBytes - bytesRead);
            if (remaining > 0) {
              chunks.push(buf.subarray(0, remaining));
              bytesRead += remaining;
            }
            truncated = true;
            if (decompressor && !decompressor.destroyed) decompressor.destroy();
            res.destroy();
            const text = new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks));
            finish(() =>
              resolve({
                statusCode,
                headers,
                bodyText: text,
                bytesRead,
                truncated,
              })
            );
            return;
          }
          chunks.push(buf);
          bytesRead += buf.byteLength;
        });

        stream.on('end', () => {
          if (settled) return;
          const text = new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks));
          finish(() =>
            resolve({
              statusCode,
              headers,
              bodyText: text,
              bytesRead,
              truncated,
            })
          );
        });

        stream.on('error', (err) => {
          if (truncated) return;
          failWith(classifyNetworkError(err));
        });

        res.on('error', (err) => {
          if (truncated) return;
          failWith(classifyNetworkError(err));
        });
      });

      req.on('error', (err) => {
        failWith(classifyNetworkError(err));
      });

      req.end();
    } catch (err) {
      failWith(classifyNetworkError(err));
    }
  });
}

function safeResolveUrl(baseUrl: URL, rawHref: string): string | null {
  const href = String(rawHref || '').trim();
  if (!href || href.startsWith('#')) return null;
  if (/^(javascript|data|vbscript|file):/i.test(href)) {
    return href.slice(0, 120);
  }
  try {
    return new URL(href, baseUrl).toString();
  } catch {
    return null;
  }
}

export async function inspectPublicWebsite(
  rawUrl: string,
  options: InspectWebsiteOptions = {}
): Promise<WebsiteInspectionResult> {
  const totalTimeoutMs = Math.max(
    1_000,
    Math.min(MAX_TOTAL_TIMEOUT_MS, options.timeoutMs ?? DEFAULT_TOTAL_TIMEOUT_MS)
  );
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;
  const maxBytes = options.maxBytes ?? MAX_RESPONSE_BYTES;
  const deadlineAt = Date.now() + totalTimeoutMs;
  const emit = (
    stage: InspectionStage,
    message: string,
    meta?: { outcome?: InspectionOutcome; httpStatus?: number }
  ) => {
    options.onStage?.(stage, message, meta);
  };

  emit('url_validation', 'Validating URL syntax, protocol, and destination rules...');
  assertNotAborted(deadlineAt, options.signal, 'url_validation');
  let currentUrl = validateSafePublicUrlSyntax(rawUrl);
  const requestedUrl = currentUrl.toString();
  const redirectChain: string[] = [requestedUrl];

  let finalResponse: RawHopResponse | null = null;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const host = currentUrl.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    emit(
      'dns_check',
      hop === 0
        ? `Checking DNS records for ${host} and blocking private networks...`
        : `Re-checking DNS records for redirect destination ${host}...`
    );
    const resolvedAddresses = await resolveAndValidateHost(host, deadlineAt, options.signal);

    emit(
      'html_retrieval',
      hop === 0
        ? `Checking reachability and retrieving static public HTML from ${host}...`
        : `Following redirect (${hop}/${maxRedirects}) to ${host}...`
    );

    let res: RawHopResponse | null = null;
    let lastConnectErr: unknown;
    for (const candidate of resolvedAddresses) {
      try {
        res = await fetchHopPinned(
          currentUrl,
          candidate,
          deadlineAt,
          maxBytes,
          options.signal,
          (statusCode) => {
            emit(
              'html_retrieval',
              `Website appears accessible for inspection (HTTP ${statusCode}). Reading static HTML...`,
              { outcome: 'accessible', httpStatus: statusCode }
            );
          }
        );
        break;
      } catch (err) {
        if (
          err instanceof WebsiteInspectionError &&
          err.code === 'CONNECTION_ERROR' &&
          resolvedAddresses.length > 1 &&
          getRemainingMs(deadlineAt) > 1000
        ) {
          lastConnectErr = err;
          continue;
        }
        throw err;
      }
    }

    if (!res) {
      throw classifyNetworkError(lastConnectErr);
    }

    if (res.statusCode >= 300 && res.statusCode < 400) {
      const rawLocation = res.headers.location;
      const location = Array.isArray(rawLocation) ? rawLocation[0] : rawLocation;
      if (!location || !location.trim()) {
        throw new WebsiteInspectionError({
          message: 'Website returned a redirect without a destination URL.',
          code: 'BAD_REDIRECT',
          stage: 'html_retrieval',
          retryable: false,
        });
      }
      if (hop >= maxRedirects) {
        throw new WebsiteInspectionError({
          message: `Stopped after too many redirects (limit: ${maxRedirects} hops).`,
          code: 'TOO_MANY_REDIRECTS',
          stage: 'html_retrieval',
          retryable: false,
        });
      }

      let nextCandidate: string;
      try {
        nextCandidate = new URL(location.trim(), currentUrl).toString();
      } catch {
        throw new WebsiteInspectionError({
          message: 'Website returned a malformed redirect location.',
          code: 'BAD_REDIRECT',
          stage: 'html_retrieval',
          retryable: false,
        });
      }

      currentUrl = validateSafePublicUrlSyntax(nextCandidate);
      redirectChain.push(currentUrl.toString());
      continue;
    }

    finalResponse = res;
    break;
  }

  if (!finalResponse) {
    throw new WebsiteInspectionError({
      message: 'Could not complete website inspection.',
      code: 'CONNECTION_ERROR',
      stage: 'html_retrieval',
      retryable: true,
    });
  }

  assertNotAborted(deadlineAt, options.signal, 'content_analysis');
  emit('content_analysis', 'Analyzing static HTML structure, forms, links, and text...');

  const contentType = String(finalResponse.headers['content-type'] || '').toLowerCase();
  const isHtml = contentType.includes('text/html') || contentType.includes('application/xhtml');

  const limitations: string[] = [
    'Read-only static HTML preview: JavaScript was not executed and forms were not submitted.',
    'Dynamic client-side content may not appear in this extracted text.',
  ];
  if (finalResponse.truncated) {
    limitations.push('Page response exceeded 512 KB and was truncated for safety.');
  }

  if (!isHtml) {
    emit('results', 'Inspection complete. Preparing risk assessment...');
    return {
      requestedUrl,
      finalUrl: currentUrl.toString(),
      redirectChain,
      statusCode: finalResponse.statusCode,
      contentType,
      bytesRead: finalResponse.bytesRead,
      title: currentUrl.hostname,
      metaDescription: '',
      headings: [],
      buttonLabels: [],
      linkLabels: [],
      textPreview: finalResponse.bodyText
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, MAX_TEXT_PREVIEW_CHARS),
      formCount: 0,
      passwordInputCount: 0,
      forms: [],
      totalLinkCount: 0,
      internalLinkCount: 0,
      externalLinkCount: 0,
      links: [],
      fetchedAt: new Date().toISOString(),
      limitations,
    };
  }

  const $ = cheerio.load(finalResponse.bodyText);

  // Extract forms & password input info before stripping tags
  const forms: ExtractedFormInfo[] = [];
  let passwordInputCount = 0;

  $('input[type="password"]').each(() => {
    passwordInputCount += 1;
  });

  $('form').each((_idx, el) => {
    if (forms.length >= MAX_FORMS_RETURNED) return;
    const form = $(el);
    const rawAction = form.attr('action') || '';
    const method = (form.attr('method') || 'GET').toUpperCase();
    const resolvedAction = rawAction
      ? safeResolveUrl(currentUrl, rawAction) || rawAction
      : currentUrl.toString();
    const hasPasswordInput = form.find('input[type="password"]').length > 0;
    const inputCount = form.find('input, select, textarea').length;
    const inputTypeSet = new Set<string>();
    form.find('input').each((_i, inp) => {
      const rawType = String($(inp).attr('type') || 'text').trim().toLowerCase().slice(0, 24);
      if (rawType) inputTypeSet.add(rawType);
    });
    if (form.find('select').length > 0) inputTypeSet.add('select');
    if (form.find('textarea').length > 0) inputTypeSet.add('textarea');
    const inputTypes = Array.from(inputTypeSet).slice(0, 12);

    let isCrossOrigin = false;
    let isInsecureHttp = false;
    let suspiciousReason: string | undefined;

    try {
      const actionUrl = new URL(resolvedAction);
      isCrossOrigin = actionUrl.hostname.toLowerCase() !== currentUrl.hostname.toLowerCase();
      isInsecureHttp = actionUrl.protocol === 'http:';
      if (isCrossOrigin && hasPasswordInput) {
        suspiciousReason = 'Password form submits to a different external domain.';
      } else if (isCrossOrigin) {
        suspiciousReason = 'Form submits data to a different external host.';
      } else if (isInsecureHttp) {
        suspiciousReason = 'Form action uses unencrypted HTTP.';
      }
    } catch {
      if (/^(javascript|data):/i.test(resolvedAction)) {
        suspiciousReason = 'Unsafe script or data form action.';
      }
    }

    forms.push({
      action: resolvedAction.slice(0, 240),
      method: method.slice(0, 12),
      hasPasswordInput,
      inputCount,
      inputTypes,
      isCrossOrigin,
      isInsecureHttp,
      suspiciousReason,
    });
  });

  // Extract internal vs external link destinations (inert strings, never clickable)
  const links: ExtractedLinkInfo[] = [];
  let internalLinkCount = 0;
  let externalLinkCount = 0;
  const seenDestinations = new Set<string>();

  $('a[href]').each((_idx, el) => {
    const rawHref = $(el).attr('href') || '';
    const resolved = safeResolveUrl(currentUrl, rawHref);
    if (!resolved) return;

    let isExternal = false;
    const flags: string[] = [];

    if (/^(javascript|data|vbscript|file):/i.test(resolved)) {
      isExternal = true;
      flags.push('unsafe scheme');
    } else {
      try {
        const destUrl = new URL(resolved);
        isExternal = destUrl.hostname.toLowerCase() !== currentUrl.hostname.toLowerCase();
        if (isExternal) {
          const check = inspectUrlSyntax(resolved);
          for (const sig of check.signals) {
            if (sig.severity === 'danger' || sig.severity === 'warning') {
              flags.push(sig.label);
            }
          }
        }
      } catch {
        return;
      }
    }

    if (isExternal) externalLinkCount += 1;
    else internalLinkCount += 1;

    if (links.length < MAX_LINKS_RETURNED && !seenDestinations.has(resolved)) {
      seenDestinations.add(resolved);
      const text = $(el).text().replace(/\s+/g, ' ').trim().slice(0, 80) || '(no label)';
      links.push({
        destination: resolved.slice(0, 240),
        text,
        isExternal,
        flags: flags.slice(0, 3),
      });
    }
  });

  const cleanText = (val: string, maxLen: number) =>
    val
      .replace(/[\u0000-\u001F\u007F]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);

  const title = cleanText($('title').first().text(), 200) || currentUrl.hostname;
  const metaDescription = cleanText(
    $('meta[name="description"]').first().attr('content') ||
      $('meta[property="og:description"]').first().attr('content') ||
      '',
    320
  );

  // Extract headings & button labels before removing non-content elements
  const formCount = $('form').length;
  const headingSet = new Set<string>();
  $('h1, h2, h3').each((_idx, el) => {
    if (headingSet.size >= 12) return;
    const txt = cleanText($(el).text(), 120);
    if (txt) headingSet.add(txt);
  });

  const buttonLabelSet = new Set<string>();
  $('button, input[type="submit"], input[type="button"], [role="button"]').each((_idx, el) => {
    if (buttonLabelSet.size >= 16) return;
    const tag = $(el).prop('tagName')?.toLowerCase();
    const rawLabel =
      tag === 'input'
        ? $(el).attr('value') || $(el).attr('aria-label') || ''
        : $(el).text() || $(el).attr('aria-label') || '';
    const txt = cleanText(String(rawLabel), 60);
    if (txt) buttonLabelSet.add(txt);
  });

  const linkLabelSet = new Set<string>();
  for (const lnk of links) {
    if (linkLabelSet.size >= 20) break;
    const txt = cleanText(lnk.text, 60);
    if (txt && txt !== '(no label)') linkLabelSet.add(txt);
  }

  // Strip executable/embedded/non-content elements completely before reading text
  $('script, style, noscript, iframe, object, embed, svg, canvas, template, head').remove();
  const textPreview = cleanText($('body').text(), MAX_TEXT_PREVIEW_CHARS);

  emit('results', 'Inspection complete. Preparing risk assessment...');

  return {
    requestedUrl,
    finalUrl: currentUrl.toString(),
    redirectChain,
    statusCode: finalResponse.statusCode,
    contentType,
    bytesRead: finalResponse.bytesRead,
    title,
    metaDescription,
    headings: Array.from(headingSet),
    buttonLabels: Array.from(buttonLabelSet),
    linkLabels: Array.from(linkLabelSet),
    textPreview,
    formCount,
    passwordInputCount,
    forms,
    totalLinkCount: internalLinkCount + externalLinkCount,
    internalLinkCount,
    externalLinkCount,
    links,
    fetchedAt: new Date().toISOString(),
    limitations,
  };
}
