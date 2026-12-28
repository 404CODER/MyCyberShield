import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileJson,
  FileText,
  FolderLock,
  ImagePlus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  MAX_ATTACHMENT_BYTES,
  MAX_EVIDENCE_RECORDS,
  buildEvidenceRecord,
  formatEvidenceExportJson,
  formatEvidenceExportText,
  getEvidenceStorageKey,
  sortEvidenceChronologically,
  validateEvidenceInput,
  type EvidenceRecord,
} from '../../utils/evidenceLocker';
import { GlassCard } from '../CyberUI';

const CATEGORY_OPTIONS: Array<{ value: EvidenceRecord['category']; label: string }> = [
  { value: 'financial_fraud', label: 'Financial / UPI Fraud' },
  { value: 'phishing', label: 'Phishing SMS / Email' },
  { value: 'digital_arrest', label: 'Digital Arrest Scam' },
  { value: 'qr_quishing', label: 'QR-Code Phishing' },
  { value: 'malicious_app', label: 'Malicious APK / App' },
  { value: 'social_impersonation', label: 'Social Impersonation' },
];

const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ACCEPTED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

function getDefaultLocalDateTime(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read screenshot file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = rawDataUrl;
  });

  const maxSide = 900;
  const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawDataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.76);
}

export function EvidenceLocker({ ownerScope = 'guest' }: { ownerScope?: string }) {
  const storageKey = getEvidenceStorageKey(ownerScope);
  const fileRef = useRef<HTMLInputElement>(null);

  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EvidenceRecord['category']>('phishing');
  const [incidentTimestamp, setIncidentTimestamp] = useState(getDefaultLocalDateTime);
  const [suspiciousUrlInput, setSuspiciousUrlInput] = useState('');
  const [messageText, setMessageText] = useState('');
  const [notes, setNotes] = useState('');
  const [redactBeforeSave, setRedactBeforeSave] = useState(true);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>(undefined);
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined);
  const [errors, setErrors] = useState<string[]>([]);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? (JSON.parse(raw) as EvidenceRecord[]) : [];
      setRecords(Array.isArray(parsed) ? sortEvidenceChronologically(parsed) : []);
    } catch {
      setRecords([]);
    }
  }, [storageKey]);

  const persistRecords = (next: EvidenceRecord[]) => {
    const sorted = sortEvidenceChronologically(next).slice(0, MAX_EVIDENCE_RECORDS);
    setRecords(sorted);
    try {
      localStorage.setItem(storageKey, JSON.stringify(sorted));
    } catch {
      setErrors(['Browser storage is full. Export older evidence and delete large screenshots to free space.']);
    }
  };

  const liveValidation = useMemo(
    () =>
      validateEvidenceInput({
        title: title || 'Draft',
        notes,
        suspiciousUrlInput,
        messageText,
        incidentTimestamp,
      }),
    [title, notes, suspiciousUrlInput, messageText, incidentTimestamp]
  );

  const handleScreenshot = async (file: File | undefined) => {
    if (!file) return;
    setErrors([]);
    const mimeOk = file.type ? ACCEPTED_IMAGE_TYPES.includes(file.type.toLowerCase()) : false;
    const extOk = ACCEPTED_IMAGE_EXT.test(file.name || '');
    if (!mimeOk && !extOk) {
      setErrors(['Only PNG, JPG, or WebP screenshots are accepted.']);
      return;
    }
    if (file.size <= 0) {
      setErrors(['The selected screenshot file is empty.']);
      return;
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setErrors(['Screenshot is too large (max 1.5 MB). Crop to the key message or debit alert first.']);
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setAttachmentDataUrl(compressed);
      setAttachmentName(file.name);
    } catch (err: unknown) {
      setErrors([err instanceof Error ? err.message : 'Unable to attach screenshot.']);
    }
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setSavedBanner(null);

    const check = validateEvidenceInput({
      title,
      notes,
      suspiciousUrlInput,
      messageText,
      incidentTimestamp,
    });
    if (!check.ok) {
      setErrors(check.errors);
      return;
    }

    const record = buildEvidenceRecord({
      title,
      category,
      incidentTimestamp,
      notes,
      urls: check.urls,
      messageText,
      redactBeforeSave,
      attachmentDataUrl,
      attachmentName,
    });

    persistRecords([record, ...records]);
    setTitle('');
    setSuspiciousUrlInput('');
    setMessageText('');
    setNotes('');
    setAttachmentDataUrl(undefined);
    setAttachmentName(undefined);
    setIncidentTimestamp(getDefaultLocalDateTime());
    if (fileRef.current) fileRef.current.value = '';
    setSavedBanner(
      record.redactedSensitive
        ? 'Evidence saved locally with sensitive credential patterns redacted.'
        : 'Evidence record added to your chronological timeline.'
    );
    window.setTimeout(() => setSavedBanner(null), 3500);
  };

  const handleDelete = (id: string) => {
    persistRecords(records.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    setRecords([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      aria-labelledby="evidence-locker-heading"
      className="space-y-6 border-t border-[var(--cs-border)] pt-10"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-1">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
            Private Device Organizer &middot; Not an Official Filing
          </p>
          <h2
            id="evidence-locker-heading"
            className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)]"
          >
            Digital Incident Evidence Locker
          </h2>
          <p className="text-xs leading-relaxed text-[var(--cs-muted)] sm:text-sm">
            Organize timestamps, suspicious URLs (stored inertly as plain text), message snippets, screenshots, and notes on this device before filing officially at{' '}
            <strong className="font-mono text-[var(--cs-ink)]">cybercrime.gov.in</strong>.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `cybershield-evidence-${new Date().toISOString().slice(0, 10)}.txt`,
                  formatEvidenceExportText(records),
                  'text/plain;charset=utf-8'
                )
              }
              className="cs-btn-secondary cs-press px-3 py-2 text-xs whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export TXT
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `cybershield-evidence-${new Date().toISOString().slice(0, 10)}.json`,
                  formatEvidenceExportJson(records),
                  'application/json;charset=utf-8'
                )
              }
              className="cs-btn-secondary cs-press px-3 py-2 text-xs whitespace-nowrap shrink-0"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="cs-btn-secondary cs-press px-3 py-2 text-xs text-[var(--cs-danger)] whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete All
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Add Evidence Form */}
        <GlassCard className="p-5 sm:p-6 lg:col-span-5">
          <form onSubmit={handleAddRecord} className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--cs-border)] pb-3">
              <FolderLock className="h-4 w-4 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <h3 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
                Add Evidence Entry
              </h3>
            </div>

            <div className="space-y-1">
              <label htmlFor="ev-title" className="block text-xs font-medium text-[var(--cs-ink)]">
                Incident Title
              </label>
              <input
                id="ev-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Suspicious KYC SMS from unknown number"
                className="cs-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="ev-category" className="block text-xs font-medium text-[var(--cs-ink)]">
                  Category
                </label>
                <select
                  id="ev-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EvidenceRecord['category'])}
                  className="cs-input w-full px-2.5 py-2 text-xs"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="ev-timestamp" className="block text-xs font-medium text-[var(--cs-ink)]">
                  Incident Date &amp; Time
                </label>
                <input
                  id="ev-timestamp"
                  type="datetime-local"
                  value={incidentTimestamp}
                  onChange={(e) => setIncidentTimestamp(e.target.value)}
                  className="cs-input w-full px-2.5 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="ev-urls" className="block text-xs font-medium text-[var(--cs-ink)]">
                Suspicious URLs (comma or line separated, stored as plain text)
              </label>
              <textarea
                id="ev-urls"
                rows={2}
                value={suspiciousUrlInput}
                onChange={(e) => setSuspiciousUrlInput(e.target.value)}
                placeholder="http://example-suspicious.click/login"
                className="cs-input w-full px-3 py-2 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="ev-message" className="block text-xs font-medium text-[var(--cs-ink)]">
                Suspicious Message / Call Snippet
              </label>
              <textarea
                id="ev-message"
                rows={3}
                maxLength={2500}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Paste the SMS, WhatsApp, or email text (avoid entering real OTPs or PINs)."
                className="cs-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="ev-notes" className="block text-xs font-medium text-[var(--cs-ink)]">
                Personal Incident Notes
              </label>
              <textarea
                id="ev-notes"
                rows={2}
                maxLength={2000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Sender phone number, UTR reference (if any), what action you took..."
                className="cs-input w-full px-3 py-2 text-xs"
              />
            </div>

            {/* Screenshot attachment */}
            <div className="space-y-1.5">
              <input
                ref={fileRef}
                id="ev-screenshot"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => handleScreenshot(e.target.files?.[0])}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="cs-btn-secondary cs-press px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Attach Screenshot
                </button>
                {attachmentName && (
                  <span className="max-w-[170px] truncate font-mono text-[11px] text-[var(--cs-sage-deep)]">
                    {attachmentName}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--cs-muted-subtle)]">
                PNG/JPG/WebP up to 1.5 MB. Resized locally and stored only on this browser.
              </p>
            </div>

            {liveValidation.sensitiveWarnings.length > 0 && (
              <div className="flex items-start gap-2 rounded-md border border-[var(--cs-bronze)]/50 bg-[var(--cs-bronze-soft)] p-3 text-xs text-[var(--cs-ink)]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                <span>
                  Sensitive pattern detected ({liveValidation.sensitiveWarnings.join(', ')}). Keep redaction checked to mask secrets before saving.
                </span>
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--cs-muted)]">
              <input
                type="checkbox"
                checked={redactBeforeSave}
                onChange={(e) => setRedactBeforeSave(e.target.checked)}
                className="h-4 w-4 accent-[#345631]"
              />
              <span>Automatically redact OTP, PIN, card, and password patterns before saving</span>
            </label>

            {errors.length > 0 && (
              <div
                role="alert"
                className="space-y-1 rounded-md border border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
              >
                {errors.map((err) => (
                  <p key={err} className="flex items-start gap-1.5">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{err}</span>
                  </p>
                ))}
              </div>
            )}

            {savedBanner && (
              <div
                role="status"
                className="cs-fade-slide flex items-start gap-2 rounded-md border border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] p-3 text-xs text-[var(--cs-sage-deep)]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{savedBanner}</span>
              </div>
            )}

            <button
              type="submit"
              className="cs-btn-primary cs-press w-full py-2.5 text-xs font-semibold"
            >
              Save to Evidence Timeline
            </button>
          </form>
        </GlassCard>

        {/* Chronological Timeline View */}
        <GlassCard className="p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--cs-border)] pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--cs-sage-deep)]" aria-hidden="true" />
              <h3 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
                Chronological Incident Timeline
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--cs-muted-subtle)]">
              {records.length} {records.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {records.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center">
              <FileText className="h-7 w-7 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
              <p className="text-sm font-medium text-[var(--cs-ink)]">
                Your evidence locker is empty
              </p>
              <p className="max-w-sm text-xs leading-relaxed text-[var(--cs-muted)]">
                Add suspicious URLs, SMS transcripts, timestamps, and screenshots on the left to build a clean timeline you can export when filing on cybercrime.gov.in.
              </p>
            </div>
          ) : (
            <ol className="relative space-y-5 border-l border-[var(--cs-border)] pl-5">
              {records.map((rec) => (
                <li key={rec.id} className="cs-fade-slide relative space-y-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-bg)]/60 p-4">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] top-5 h-2.5 w-2.5 rounded-full border-2 border-[var(--cs-paper)] bg-[var(--cs-bronze)]"
                  />
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-mono text-[11px] text-[var(--cs-bronze-deep)]">
                        {rec.incidentTimestamp.replace('T', ' ')} &middot;{' '}
                        {rec.category.replace(/_/g, ' ').toUpperCase()}
                      </p>
                      <h4 className="font-display text-sm font-semibold text-[var(--cs-ink)]">
                        {rec.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete evidence entry ${rec.title}`}
                      onClick={() => handleDelete(rec.id)}
                      className="rounded-md p-1.5 text-[var(--cs-muted)] transition-colors hover:bg-[var(--cs-danger-soft)] hover:text-[var(--cs-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {rec.redactedSensitive && (
                    <p className="font-mono text-[10px] text-[var(--cs-sage-deep)]">
                      Sensitive credential patterns redacted automatically
                    </p>
                  )}

                  {rec.suspiciousUrls.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium text-[var(--cs-muted)]">
                        URLs (inert text — do not open):
                      </p>
                      {rec.suspiciousUrls.map((u, idx) => (
                        <p key={idx} className="rounded bg-[var(--cs-surface)] px-2 py-1 font-mono text-[11px] text-[var(--cs-ink)] break-all">
                          {u}
                        </p>
                      ))}
                    </div>
                  )}

                  {rec.messageText && (
                    <p className="whitespace-pre-wrap rounded bg-[var(--cs-surface)] p-2.5 text-xs leading-relaxed text-[var(--cs-ink)]">
                      {rec.messageText}
                    </p>
                  )}

                  {rec.notes && (
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                      {rec.notes}
                    </p>
                  )}

                  {rec.attachmentDataUrl && (
                    <div className="pt-1">
                      <img
                        src={rec.attachmentDataUrl}
                        alt={`Evidence screenshot for ${rec.title}`}
                        className="max-h-48 rounded border border-[var(--cs-border)] object-contain bg-[var(--cs-paper)]"
                      />
                      {rec.attachmentName && (
                        <p className="mt-1 font-mono text-[10px] text-[var(--cs-muted-subtle)]">
                          {rec.attachmentName}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </GlassCard>
      </div>
    </section>
  );
}
