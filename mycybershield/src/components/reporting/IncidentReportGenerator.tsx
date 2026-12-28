import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  ShieldAlert,
} from 'lucide-react';
import {
  LIMITS,
  detectSensitiveCredentials,
  generateReportRef,
} from '../../utils/security';
import { GlassCard } from '../CyberUI';

const REPORT_CATEGORIES = [
  { value: 'Online Financial / UPI Fraud', label: 'Online Financial / UPI Fraud' },
  { value: 'Phishing (SMS / Email / WhatsApp)', label: 'Phishing (SMS / Email / WhatsApp)' },
  { value: 'Digital Arrest / Authority Impersonation', label: 'Digital Arrest / Authority Impersonation' },
  { value: 'Malicious App / APK Fraud', label: 'Malicious App / APK Fraud' },
  { value: 'QR Code / Quishing Scam', label: 'QR Code / Quishing Scam' },
  { value: 'Social Media Hack / Impersonation', label: 'Social Media Hack / Impersonation' },
  { value: 'Identity Theft', label: 'Identity Theft' },
];

export function IncidentReportGenerator() {
  const [category, setCategory] = useState(REPORT_CATEGORIES[0].value);
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [evidenceDetails, setEvidenceDetails] = useState('');
  const [financialLoss, setFinancialLoss] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [generatedRef, setGeneratedRef] = useState<string | null>(null);

  const combinedText = `${description}\n${evidenceDetails}`;
  const credCheck = detectSensitiveCredentials(combinedText);

  const handleDownloadPdf = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (description.trim().length < 20) {
      setError('Please write a brief incident description (at least 20 characters).');
      return;
    }
    if (credCheck.found) {
      setError(
        `Remove sensitive values before exporting (${credCheck.labels.join(', ')}). Never place OTPs, PINs, passwords, or CVVs inside summary PDFs.`
      );
      return;
    }

    const numericLoss = financialLoss.trim() ? Number(financialLoss.replace(/,/g, '')) : 0;
    if (financialLoss.trim() && (Number.isNaN(numericLoss) || numericLoss < 0)) {
      setError('Please enter a valid non-negative financial loss amount, or leave it blank.');
      return;
    }

    try {
      const refCode = generateReportRef();
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 48;
      const maxWidth = pageWidth - margin * 2;
      let y = 56;

      // Header Banner
      doc.setFillColor(23, 26, 25);
      doc.rect(0, 0, pageWidth, 88, 'F');
      doc.setTextColor(169, 201, 163);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('CYBERSHIELD — PERSONAL INCIDENT SUMMARY', margin, 36);
      doc.setTextColor(244, 240, 232);
      doc.setFontSize(18);
      doc.text('Cyber Incident Preparation Sheet', margin, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(233, 230, 221);
      doc.text(`Draft Reference: ${refCode}  |  Generated: ${new Date().toLocaleString()}`, margin, 76);

      y = 116;

      // Mandatory disclaimer box
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(239, 68, 68);
      doc.roundedRect(margin, y, maxWidth, 46, 4, 4, 'FD');
      doc.setTextColor(153, 27, 27);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('IMPORTANT NOTICE — NOT AN OFFICIAL POLICE COMPLAINT', margin + 10, y + 17);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const disclaimer =
        'This PDF is a personal organizer only and has NOT been submitted to police, banks, or any government authority. For official reporting in India, call 1930 or file directly at https://cybercrime.gov.in/.';
      doc.text(doc.splitTextToSize(disclaimer, maxWidth - 20), margin + 10, y + 31);
      y += 68;

      const addSection = (title: string, body: string) => {
        if (y > 720) {
          doc.addPage();
          y = 56;
        }
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(title, margin, y);
        y += 6;
        doc.setDrawColor(203, 213, 225);
        doc.line(margin, y, pageWidth - margin, y);
        y += 16;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(51, 65, 85);
        const lines = doc.splitTextToSize(body || 'Not provided', maxWidth);
        doc.text(lines, margin, y);
        y += lines.length * 14 + 18;
      };

      addSection('1. Incident Overview', [
        `Category: ${category}`,
        `Incident Date: ${incidentDate || 'Not specified'}`,
        `Estimated Financial Loss: ${
          financialLoss.trim() ? `INR ${numericLoss.toLocaleString('en-IN')}` : 'None / Not specified'
        }`,
      ].join('\n'));

      addSection('2. Description of What Happened', description.trim());

      addSection(
        '3. Evidence & Contact Details Recorded',
        evidenceDetails.trim() ||
          'Add caller phone numbers, SMS sender IDs, plain-text URLs, screenshot filenames, and UTR/RRN references before filing officially.'
      );

      addSection(
        '4. Immediate Official Channels (India)',
        [
          '- Financial cyber fraud helpline: Dial 1930 immediately',
          '- National Cyber Crime Reporting Portal: https://cybercrime.gov.in/',
          '- General emergency police assistance: Dial 112',
          '- Bank fraud desk: Use only the official helpline on your card or bank app',
          '- Never share OTPs, UPI PINs, CVVs, or passwords with anyone',
        ].join('\n')
      );

      doc.save(`cybershield-incident-summary-${refCode.toLowerCase()}.pdf`);
      setGeneratedRef(refCode);
    } catch {
      setError('Could not generate the PDF file in your browser. Please try again.');
    }
  };

  return (
    <section aria-labelledby="pdf-report-heading" className="space-y-5 border-t border-[var(--cs-border)] pt-10">
      <div className="space-y-1.5 max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-[var(--cs-bronze-deep)]">
          Structured Preparation Document
        </p>
        <h2 id="pdf-report-heading" className="text-2xl font-semibold text-[var(--cs-ink)]">
          Cyber Incident Report Generator (PDF)
        </h2>
        <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
          Create a clean, printable PDF summary of your incident details to keep ready when calling <strong className="text-[var(--cs-ink)]">1930</strong> or filing officially on <strong className="text-[var(--cs-ink)]">cybercrime.gov.in</strong>. This PDF is generated strictly in your browser — it is <strong className="text-[var(--cs-ink)]">not</strong> an official police complaint and is <strong className="text-[var(--cs-ink)]">not</strong> submitted anywhere.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <GlassCard className="p-6 lg:col-span-7">
          <form onSubmit={handleDownloadPdf} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="pdf-category" className="text-xs font-medium text-[var(--cs-muted)]">
                  Incident Category
                </label>
                <select
                  id="pdf-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2.5 text-sm text-[var(--cs-ink)] focus:border-[var(--cs-bronze)] focus:outline-none"
                >
                  {REPORT_CATEGORIES.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="pdf-date" className="text-xs font-medium text-[var(--cs-muted)]">
                  Incident Date
                </label>
                <input
                  id="pdf-date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2.5 text-sm text-[var(--cs-ink)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="pdf-description" className="text-xs font-medium text-[var(--cs-muted)]">
                  Incident Description (Do NOT enter OTPs, PINs, or passwords)
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[var(--cs-muted)]">
                  {description.length}/{LIMITS.REPORT_DESC_MAX}
                </span>
              </div>
              <textarea
                id="pdf-description"
                rows={4}
                maxLength={LIMITS.REPORT_DESC_MAX}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe who contacted you, what they claimed, approximate time, and actions taken..."
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pdf-evidence" className="text-xs font-medium text-[var(--cs-muted)]">
                Evidence Details (phone numbers, sender IDs, plain-text URLs, UTR/RRN)
              </label>
              <textarea
                id="pdf-evidence"
                rows={3}
                maxLength={1000}
                value={evidenceDetails}
                onChange={(e) => setEvidenceDetails(e.target.value)}
                placeholder="Example: Caller +91-XXXXX-XXXXX, suspicious link copied as plain text, UTR reference number..."
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pdf-loss" className="text-xs font-medium text-[var(--cs-muted)]">
                Estimated Financial Loss (INR, optional)
              </label>
              <input
                id="pdf-loss"
                type="number"
                min={0}
                step="any"
                value={financialLoss}
                onChange={(e) => setFinancialLoss(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 font-mono text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
            </div>

            {credCheck.found && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Sensitive values detected ({credCheck.labels.join(', ')}). Please remove OTPs, PINs, passwords, or card numbers before generating the PDF.
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3 text-xs text-[var(--cs-danger)]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {generatedRef && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-3 text-xs text-[var(--cs-sage-deep)]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                <span>
                  PDF downloaded (draft ref <span className="font-mono font-semibold">{generatedRef}</span>). Reminder: submit officially at cybercrime.gov.in or dial 1930.
                </span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Incident Summary PDF
            </button>
          </form>
        </GlassCard>

        {/* Live Structured Summary Preview */}
        <GlassCard className="p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--cs-border)] pb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--cs-ink)]">
              <FileText className="h-4 w-4 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <span>Summary Preview</span>
            </div>
            <span className="text-[11px] font-medium text-[var(--cs-bronze-deep)]">Not Official Filing</span>
          </div>

          <dl className="space-y-3 text-xs">
            <div>
              <dt className="text-[var(--cs-muted)]">Category</dt>
              <dd className="mt-0.5 font-medium text-[var(--cs-ink)]">{category}</dd>
            </div>
            <div>
              <dt className="text-[var(--cs-muted)]">Incident Date</dt>
              <dd className="mt-0.5 font-mono text-[var(--cs-ink)]">{incidentDate || 'Not set'}</dd>
            </div>
            <div>
              <dt className="text-[var(--cs-muted)]">Financial Loss</dt>
              <dd className="mt-0.5 font-mono text-[var(--cs-ink)] tabular-nums">
                {financialLoss.trim()
                  ? `INR ${Number(financialLoss).toLocaleString('en-IN')}`
                  : 'None / Not specified'}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--cs-muted)]">Description</dt>
              <dd className="mt-0.5 whitespace-pre-wrap break-words text-[var(--cs-ink)] leading-relaxed">
                {description.trim() || 'Start typing to preview your structured incident summary.'}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--cs-muted)]">Evidence Details</dt>
              <dd className="mt-0.5 whitespace-pre-wrap break-words text-[var(--cs-muted)] leading-relaxed">
                {evidenceDetails.trim() || 'Optional phone numbers, URLs, screenshot names, or UTR numbers.'}
              </dd>
            </div>
          </dl>

          <p className="border-t border-[var(--cs-border)] pt-3 text-[11px] leading-relaxed text-[var(--cs-muted)]">
            Generated locally inside your browser using jsPDF. Nothing entered here is sent to law enforcement, banks, or external servers.
          </p>
        </GlassCard>
      </div>
    </section>
  );
}
