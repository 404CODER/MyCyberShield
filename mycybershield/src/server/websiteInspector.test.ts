import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyInspectionOutcome,
  isBlockedIpAddress,
  validateSafePublicUrlSyntax,
  inspectPublicWebsite,
  WebsiteInspectionError,
  type InspectionOutcome,
  type InspectionStage,
} from './websiteInspector.ts';

describe('isBlockedIpAddress', () => {
  it('blocks private, loopback, metadata, reserved, and multicast IPv4 addresses', () => {
    const blocked = [
      '0.0.0.0',
      '10.0.0.1',
      '10.255.255.254',
      '100.64.0.1',
      '100.127.255.254',
      '127.0.0.1',
      '127.255.255.254',
      '169.254.169.254',
      '172.16.0.1',
      '172.31.255.254',
      '192.0.0.1',
      '192.0.2.1',
      '192.88.99.1',
      '192.168.0.1',
      '192.168.1.25',
      '198.18.0.1',
      '198.51.100.42',
      '203.0.113.10',
      '224.0.0.1',
      '240.0.0.1',
      '255.255.255.255',
      '',
      'not-an-ip',
    ];
    for (const ip of blocked) {
      assert.equal(isBlockedIpAddress(ip), true, `Expected IPv4/invalid "${ip}" to be blocked`);
    }
  });

  it('blocks private, loopback, mapped, NAT64, tunnel, and reserved IPv6 addresses', () => {
    const blocked = [
      '::',
      '::1',
      '0:0:0:0:0:0:0:1',
      'fc00::1',
      'fd12:3456:789a::1',
      'fe80::1',
      'febf::1',
      'fec0::1',
      'ff02::1',
      '100::1',
      '64:ff9b::127.0.0.1',
      '64:ff9b::7f00:1',
      '64:ff9b:1::1',
      '2001:db8::1',
      '2001::1',
      '2002:7f00:0001::',
      '::ffff:127.0.0.1',
      '::ffff:7f00:1',
      '::ffff:169.254.169.254',
      '::ffff:10.0.0.5',
      '::127.0.0.1',
      '[::1]',
      'fe80::1%eth0',
    ];
    for (const ip of blocked) {
      assert.equal(isBlockedIpAddress(ip), true, `Expected IPv6 "${ip}" to be blocked`);
    }
  });

  it('allows legitimate public IPv4 and IPv6 addresses', () => {
    const allowed = [
      '1.1.1.1',
      '8.8.8.8',
      '93.184.216.34',
      '104.20.23.154',
      '172.32.0.1',
      '100.63.255.255',
      '100.128.0.1',
      '2606:4700:10::6814:179a',
      '2606:2800:220:1:248:1893:25c8:1946',
      '::ffff:93.184.216.34',
    ];
    for (const ip of allowed) {
      assert.equal(isBlockedIpAddress(ip), false, `Expected public IP "${ip}" to be allowed`);
    }
  });
});

describe('validateSafePublicUrlSyntax', () => {
  it('blocks invalid syntax, control chars, non-HTTP schemes, creds, non-standard ports, and internal hosts', () => {
    const rejected: Array<{ url: string; code: string }> = [
      { url: '', code: 'INVALID_URL' },
      { url: 'not-a-url', code: 'INVALID_URL' },
      { url: 'http://example.com/\r\ninjected', code: 'INVALID_URL' },
      { url: 'ftp://example.com/file', code: 'INVALID_URL' },
      { url: 'file:///etc/passwd', code: 'INVALID_URL' },
      { url: 'javascript:alert(1)', code: 'INVALID_URL' },
      { url: 'data:text/html,<h1>hi</h1>', code: 'INVALID_URL' },
      { url: 'http://user:pass@example.com', code: 'BLOCKED_DESTINATION' },
      { url: 'http://example.com:22', code: 'BLOCKED_DESTINATION' },
      { url: 'http://example.com:6379', code: 'BLOCKED_DESTINATION' },
      { url: 'http://localhost', code: 'BLOCKED_DESTINATION' },
      { url: 'http://metadata.google.internal/computeMetadata/v1/', code: 'BLOCKED_DESTINATION' },
      { url: 'http://printer.local', code: 'BLOCKED_DESTINATION' },
      { url: 'http://service.internal', code: 'BLOCKED_DESTINATION' },
      { url: 'http://127.0.0.1', code: 'BLOCKED_DESTINATION' },
      { url: 'http://169.254.169.254/latest/meta-data/', code: 'BLOCKED_DESTINATION' },
      { url: 'http://[::1]/', code: 'BLOCKED_DESTINATION' },
    ];

    for (const entry of rejected) {
      assert.throws(
        () => validateSafePublicUrlSyntax(entry.url),
        (err: unknown) =>
          err instanceof WebsiteInspectionError && err.code === entry.code,
        `Expected "${entry.url}" to fail with ${entry.code}`
      );
    }
  });

  it('accepts valid HTTP/HTTPS public URLs and defaults scheme to HTTPS', () => {
    assert.equal(validateSafePublicUrlSyntax('example.com').toString(), 'https://example.com/');
    assert.equal(
      validateSafePublicUrlSyntax('http://example.com:80/test').toString(),
      'http://example.com/test'
    );
    assert.equal(
      validateSafePublicUrlSyntax('https://example.com:443/path?a=1').toString(),
      'https://example.com/path?a=1'
    );
  });
});

describe('inspectPublicWebsite', () => {
  it('emits all 5 stages in order plus accessible outcome meta for example.com', async () => {
    const stages: InspectionStage[] = [];
    const outcomes: InspectionOutcome[] = [];
    const result = await inspectPublicWebsite('https://example.com', {
      timeoutMs: 8000,
      onStage: (stage, _msg, meta) => {
        stages.push(stage);
        if (meta?.outcome) outcomes.push(meta.outcome);
      },
    });

    assert.equal(result.statusCode, 200);
    assert.equal(result.title, 'Example Domain');
    assert.ok(result.textPreview.length > 20);
    assert.equal(stages[0], 'url_validation');
    assert.ok(stages.includes('dns_check'));
    assert.ok(stages.includes('html_retrieval'));
    assert.ok(stages.includes('content_analysis'));
    assert.equal(stages[stages.length - 1], 'results');
    assert.ok(outcomes.includes('accessible'));
  });

  it('classifies HTTP 403, 401, 404, 429, 5xx, DNS, and timeout outcomes accurately', () => {
    assert.equal(classifyInspectionOutcome('HTTP_ERROR', 403), 'blocked_403');
    assert.equal(classifyInspectionOutcome('HTTP_ERROR', 401), 'auth_required_401');
    assert.equal(classifyInspectionOutcome('HTTP_ERROR', 404), 'unavailable');
    assert.equal(classifyInspectionOutcome('HTTP_ERROR', 429), 'unavailable');
    assert.equal(classifyInspectionOutcome('HTTP_ERROR', 500), 'unavailable');
    assert.equal(classifyInspectionOutcome('HTTP_ERROR', 503), 'unavailable');
    assert.equal(classifyInspectionOutcome('DNS_FAILED'), 'unavailable');
    assert.equal(classifyInspectionOutcome('CONNECTION_ERROR'), 'unavailable');
    assert.equal(classifyInspectionOutcome('TIMEOUT'), 'timeout');
    assert.equal(classifyInspectionOutcome('DNS_TIMEOUT'), 'timeout');
  });

  it('returns DNS_FAILED with unavailable outcome for nonexistent domains', async () => {
    await assert.rejects(
      () =>
        inspectPublicWebsite('https://nonexistent-domain-cybershield-test-12345.invalid', {
          timeoutMs: 5000,
        }),
      (err: unknown) =>
        err instanceof WebsiteInspectionError &&
        err.code === 'DNS_FAILED' &&
        err.outcome === 'unavailable' &&
        err.stage === 'dns_check'
    );
  });

  it('respects an aborted signal immediately with TIMEOUT error and timeout outcome', async () => {
    const controller = new AbortController();
    controller.abort();
    await assert.rejects(
      () =>
        inspectPublicWebsite('https://example.com', {
          timeoutMs: 5000,
          signal: controller.signal,
        }),
      (err: unknown) =>
        err instanceof WebsiteInspectionError &&
        err.code === 'TIMEOUT' &&
        err.outcome === 'timeout'
    );
  });

  it('times out cleanly when given an already-expired budget', async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5);
    try {
      await assert.rejects(
        () =>
          inspectPublicWebsite('https://example.com', {
            timeoutMs: 1000,
            signal: controller.signal,
          }),
        (err: unknown) =>
          err instanceof WebsiteInspectionError &&
          err.code === 'TIMEOUT' &&
          err.outcome === 'timeout'
      );
    } finally {
      clearTimeout(timer);
    }
  });
});
