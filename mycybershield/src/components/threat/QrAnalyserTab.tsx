import React, { useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertTriangle,
  Globe,
  Loader2,
  QrCode,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  buildUnifiedThreatReport,
  classifyQrPayload,
  type UnifiedThreatReport,
} from '../../utils/threatEngine';

interface QrAnalyserTabProps {
  onReportReady: (report: UnifiedThreatReport, qrPayload: string) => void;
  onInspectUrlInInspector: (url: string) => void;
  onInspectWebsiteNow: (url: string) => void;
  onClear?: () => void;
  inspectingWebsite: boolean;
}

const MAX_QR_IMAGE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ACCEPTED_EXT = /\.(png|jpe?g|webp)$/i;

const SAMPLE_PAYLOADS = [
  {
    id: 'upi-refund',
    label: 'Fake Refund UPI QR (Fictional)',
    payload: 'upi://pay?pa=refund-desk-demo@okaxis&pn=Refund%20Verification&am=4999&cu=INR',
  },
  {
    id: 'phish-url',
    label: 'Suspicious Shortened Link QR (Fictional)',
    payload: 'http://bit.ly/demo-kyc-update-alert',
  },
  {
    id: 'safe-example',
    label: 'Standard Website QR (Fictional)',
    payload: 'https://example.org/help',
  },
];

export function QrAnalyserTab({
  onReportReady,
  onInspectUrlInInspector,
  onInspectWebsiteNow,
  onClear,
  inspectingWebsite,
}: QrAnalyserTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [decoding, setDecoding] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [decodedText, setDecodedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const processDecodedPayload = (payload: string, sourceLabel: string) => {
    setDecodedText(payload);
    setFileName(sourceLabel);
    setError(null);
    const classified = classifyQrPayload(payload);
    const report = buildUnifiedThreatReport({
      qrPayload: payload,
      url: classified.extractedUrl || undefined,
    });
    onReportReady(report, payload);
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    const mimeOk = file.type ? ACCEPTED_TYPES.includes(file.type.toLowerCase()) : false;
    const extOk = ACCEPTED_EXT.test(file.name || '');
    if (!mimeOk && !extOk) {
      setError('Unsupported image format. Please upload a PNG, JPG, or WebP QR code image.');
      return;
    }
    if (file.size <= 0) {
      setError('The selected image file is empty. Choose a valid PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > MAX_QR_IMAGE_BYTES) {
      setError('Image is too large (maximum 10 MB).');
      return;
    }

    setDecoding(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read the selected image file.'));
        reader.readAsDataURL(file);
      });

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode image dimensions.'));
        el.src = dataUrl;
      });

      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Browser canvas is unavailable for local QR decoding.');
      }
      ctx.drawImage(img, 0, 0, w, h);
      const imageData = ctx.getImageData(0, 0, w, h);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });

      setPreviewUrl(dataUrl);
      if (!code || !code.data.trim()) {
        setDecodedText(null);
        setFileName(file.name);
        setError(
          'No QR code was detected in this image. Try a clearer, well-lit crop of the QR square.'
        );
        return;
      }

      processDecodedPayload(code.data.trim(), file.name);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to process the QR code image.');
    } finally {
      setDecoding(false);
    }
  };

  const handleClear = () => {
    setFileName(null);
    setDecodedText(null);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClear?.();
  };

  const classified = decodedText ? classifyQrPayload(decodedText) : null;

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3 text-xs text-[var(--cs-muted)]">
        <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
        <p>
          QR images are decoded{' '}
          <strong className="font-semibold text-[var(--cs-ink)]">strictly inside your browser</strong>{' '}
          using local pixel analysis — your image is never uploaded to a server.
        </p>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex flex-col items-center justify-center rounded-lg border border-dashed p-7 text-center transition-colors ${
          dragging
            ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]'
            : 'border-[var(--cs-border-strong)] bg-[var(--cs-bg)]/60 hover:border-[var(--cs-bronze)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          id="qr-image-upload"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {decoding ? (
          <Loader2 className="h-7 w-7 animate-spin text-[var(--cs-bronze-deep)]" aria-hidden="true" />
        ) : (
          <Upload className="h-7 w-7 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
        )}
        <p className="mt-3 font-display text-sm font-semibold text-[var(--cs-ink)]">
          {decoding ? 'Decoding QR locally...' : 'Drop a QR code image or browse'}
        </p>
        <p className="mt-1 font-mono text-[11px] text-[var(--cs-muted-subtle)]">
          PNG, JPG, or WebP &middot; Max 10 MB &middot; Offline decoding
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={decoding}
            className="cs-btn-primary px-4 py-2 text-xs disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            Choose Image
          </button>
          {(fileName || previewUrl || decodedText) && (
            <button
              type="button"
              onClick={handleClear}
              className="cs-btn-secondary px-3 py-2 text-xs whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Fictional Sample Payloads */}
      <div className="space-y-1.5">
        <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
          Test without an image (fictional payloads)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PAYLOADS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setPreviewUrl(null);
                processDecodedPayload(sample.payload, sample.label);
              }}
              className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1.5 text-[11px] text-[var(--cs-ink)] transition-colors hover:border-[var(--cs-bronze)] whitespace-nowrap shrink-0"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Decoded Output */}
      {decodedText && classified && (
        <div className="space-y-3 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-bg)]/70 p-4">
          <div className="flex flex-wrap items-start gap-3">
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Uploaded QR code preview"
                className="h-20 w-20 shrink-0 rounded-md border border-[var(--cs-border)] bg-white object-contain p-1"
              />
            )}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                  Decoded Payload &middot; {classified.label}
                </p>
                {fileName && (
                  <span className="truncate font-mono text-[11px] text-[var(--cs-muted-subtle)]">
                    {fileName}
                  </span>
                )}
              </div>
              <p className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-3 py-2 font-mono text-xs text-[var(--cs-ink)] break-all select-all">
                {decodedText}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-md border border-[var(--cs-bronze)]/40 bg-[var(--cs-bronze-soft)] p-2.5 text-xs text-[var(--cs-bronze-deep)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{classified.warning}</span>
          </div>

          {classified.extractedUrl && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onInspectUrlInInspector(classified.extractedUrl)}
                className="cs-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
              >
                Open in URL Inspector
              </button>
              <button
                type="button"
                disabled={inspectingWebsite}
                onClick={() => onInspectWebsiteNow(classified.extractedUrl)}
                className="cs-btn-primary px-3 py-1.5 text-xs disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {inspectingWebsite ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Inspect Website Safely
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
