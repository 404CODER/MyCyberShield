import React, { useEffect } from 'react';
import { AlertTriangle, ShieldAlert, X } from 'lucide-react';

export interface AdminConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  securityNote?: string;
  confirmLabel: string;
  tone?: 'danger' | 'warning' | 'primary';
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  securityNote,
  confirmLabel,
  tone = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}: AdminConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  const confirmClasses =
    tone === 'danger'
      ? 'bg-[#8B332E] text-[#F4F0E8] hover:bg-[#722824]'
      : tone === 'warning'
      ? 'bg-[#8A5B20] text-[#F4F0E8] hover:bg-[#724A19]'
      : 'bg-[var(--cs-ink)] text-[var(--cs-bg)] hover:opacity-90';

  const iconClasses =
    tone === 'danger'
      ? 'text-[var(--cs-danger)]'
      : tone === 'warning'
      ? 'text-[var(--cs-bronze-deep)]'
      : 'text-[var(--cs-bronze-deep)]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171A19]/70 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      aria-describedby="admin-confirm-desc"
    >
      <div className="cs-glass w-full max-w-md space-y-4 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-6 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {tone === 'primary' ? (
              <ShieldAlert className={`mt-0.5 h-5 w-5 shrink-0 ${iconClasses}`} aria-hidden="true" />
            ) : (
              <AlertTriangle className={`mt-0.5 h-5 w-5 shrink-0 ${iconClasses}`} aria-hidden="true" />
            )}
            <h3 id="admin-confirm-title" className="text-base font-semibold text-[var(--cs-ink)]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Close confirmation dialog"
            onClick={onCancel}
            className="rounded-lg p-1 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)] disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p id="admin-confirm-desc" className="text-sm leading-relaxed text-[var(--cs-muted)]">
          {description}
        </p>

        {securityNote && (
          <p className="rounded-xl border border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--cs-bronze-deep)]">
            {securityNote}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 ${confirmClasses}`}
          >
            {busy ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
