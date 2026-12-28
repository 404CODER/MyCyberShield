import { detectSensitiveCredentials, redactSensitiveText } from './security';

export interface EvidenceRecord {
  id: string;
  title: string;
  category:
    | 'financial_fraud'
    | 'phishing'
    | 'digital_arrest'
    | 'malicious_app'
    | 'qr_quishing'
    | 'social_impersonation';
  incidentTimestamp: string; // ISO string or datetime-local string
  notes: string;
  suspiciousUrls: string[];
  messageText: string;
  attachmentDataUrl?: string;
  attachmentName?: string;
  redactedSensitive: boolean;
  createdAt: number;
}

export const MAX_EVIDENCE_RECORDS = 40;
export const MAX_ATTACHMENT_BYTES = 1.5 * 1024 * 1024; // 1.5 MB raw limit before safe preview check

export function getEvidenceStorageKey(uidOrGuest: string): string {
  const safeScope = String(uidOrGuest || 'guest').replace(/[^a-zA-Z0-9_-]/g, '');
  return `cybershield_evidence_locker_v1_${safeScope || 'guest'}`;
}

export function sortEvidenceChronologically(records: EvidenceRecord[]): EvidenceRecord[] {
  return [...records].sort((a, b) => {
    const ta = Date.parse(a.incidentTimestamp) || a.createdAt || 0;
    const tb = Date.parse(b.incidentTimestamp) || b.createdAt || 0;
    return tb - ta;
  });
}

export function validateEvidenceInput(input: {
  title: string;
  notes: string;
  suspiciousUrlInput: string;
  messageText: string;
  incidentTimestamp: string;
}): {
  ok: boolean;
  errors: string[];
  urls: string[];
  sensitiveWarnings: string[];
} {
  const errors: string[] = [];
  const title = input.title.trim();
  const notes = input.notes.trim();
  const messageText = input.messageText.trim();

  if (title.length < 3) {
    errors.push('Enter a brief incident title (at least 3 characters).');
  }
  if (title.length > 120) {
    errors.push('Incident title must be 120 characters or fewer.');
  }
  if (!notes && !messageText && !input.suspiciousUrlInput.trim()) {
    errors.push('Add incident notes, suspicious message text, or at least one URL.');
  }
  if (!input.incidentTimestamp || Number.isNaN(Date.parse(input.incidentTimestamp))) {
    errors.push('Select a valid incident date and time.');
  }

  const urls = input.suspiciousUrlInput
    .split(/[\n,]+/)
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 10);

  for (const u of urls) {
    if (/^(javascript|data|vbscript):/i.test(u)) {
      errors.push('Dangerous link schemes (javascript:, data:, vbscript:) are not permitted.');
      break;
    }
  }

  const combined = `${title}\n${notes}\n${messageText}`;
  const sensitive = detectSensitiveCredentials(combined);

  return {
    ok: errors.length === 0,
    errors,
    urls,
    sensitiveWarnings: sensitive.found ? sensitive.labels : [],
  };
}

export function buildEvidenceRecord(params: {
  title: string;
  category: EvidenceRecord['category'];
  incidentTimestamp: string;
  notes: string;
  urls: string[];
  messageText: string;
  redactBeforeSave: boolean;
  attachmentDataUrl?: string;
  attachmentName?: string;
}): EvidenceRecord {
  const notesOut = params.redactBeforeSave ? redactSensitiveText(params.notes.trim(), 2000) : params.notes.trim();
  const messageOut = params.redactBeforeSave
    ? redactSensitiveText(params.messageText.trim(), 2500)
    : params.messageText.trim();
  const detected =
    detectSensitiveCredentials(`${params.notes}\n${params.messageText}`).found;

  return {
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: params.title.trim().slice(0, 120),
    category: params.category,
    incidentTimestamp: params.incidentTimestamp,
    notes: notesOut.slice(0, 2000),
    suspiciousUrls: params.urls.slice(0, 10),
    messageText: messageOut.slice(0, 2500),
    attachmentDataUrl:
      params.attachmentDataUrl && /^data:image\/(png|jpeg|webp);base64,/i.test(params.attachmentDataUrl)
        ? params.attachmentDataUrl
        : undefined,
    attachmentName: params.attachmentName ? params.attachmentName.slice(0, 120) : undefined,
    redactedSensitive: Boolean(params.redactBeforeSave && detected),
    createdAt: Date.now(),
  };
}

export function formatEvidenceExportText(records: EvidenceRecord[]): string {
  const sorted = sortEvidenceChronologically(records);
  const lines: string[] = [
    'CYBERSHIELD — DIGITAL INCIDENT EVIDENCE SUMMARY',
    'Note: Personal evidence record only — NOT an official police complaint.',
    'For financial cyber fraud in India, call 1930 immediately and report at https://cybercrime.gov.in/',
    `Generated: ${new Date().toISOString()}`,
    `Total Entries: ${sorted.length}`,
    '----------------------------------------------------------------',
    '',
  ];

  sorted.forEach((rec, idx) => {
    lines.push(`${idx + 1}. ${rec.title} [${rec.category.replace(/_/g, ' ').toUpperCase()}]`);
    lines.push(`   Incident Time: ${rec.incidentTimestamp}`);
    if (rec.redactedSensitive) {
      lines.push('   Privacy Note: Sensitive credential patterns were redacted before saving.');
    }
    if (rec.suspiciousUrls.length > 0) {
      lines.push(`   Suspicious URLs (plain text, do not open): ${rec.suspiciousUrls.join(' | ')}`);
    }
    if (rec.messageText) {
      lines.push(`   Message / Text: ${rec.messageText}`);
    }
    if (rec.notes) {
      lines.push(`   Notes: ${rec.notes}`);
    }
    if (rec.attachmentName) {
      lines.push(`   Screenshot Attached: ${rec.attachmentName}`);
    }
    lines.push('');
  });

  return lines.join('\n');
}

export function formatEvidenceExportJson(records: EvidenceRecord[]): string {
  const sorted = sortEvidenceChronologically(records).map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    incidentTimestamp: r.incidentTimestamp,
    suspiciousUrls: r.suspiciousUrls,
    messageText: r.messageText,
    notes: r.notes,
    attachmentName: r.attachmentName || null,
    redactedSensitive: r.redactedSensitive,
  }));
  return JSON.stringify(
    {
      source: 'CyberShield Digital Incident Evidence Locker',
      disclaimer:
        'Personal organization export only — not an official government filing. Call 1930 or report at https://cybercrime.gov.in/.',
      exportedAt: new Date().toISOString(),
      count: sorted.length,
      records: sorted,
    },
    null,
    2
  );
}
