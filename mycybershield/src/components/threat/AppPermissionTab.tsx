import React, { useMemo, useRef, useState } from 'react';
import {
  Accessibility,
  AlertOctagon,
  AlertTriangle,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCode2,
  HardDrive,
  Info,
  Layers,
  MapPin,
  MessageSquare,
  Mic,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { APP_ANALYSER_CATEGORIES, APP_ANALYSER_PRESETS } from '../../data/cybershieldData';
import type { AppCategoryKey, AppPermissionKey } from '../../types/cybershield';
import { analyzeAppPermissions, PERMISSION_LABELS } from '../../utils/security';
import {
  buildUnifiedThreatReport,
  extractPermissionsFromManifestText,
  type UnifiedThreatReport,
} from '../../utils/threatEngine';

interface AppPermissionTabProps {
  onReportReady: (report: UnifiedThreatReport) => void;
  onClear?: () => void;
}

const MAX_MANIFEST_BYTES = 25 * 1024 * 1024; // 25 MB cap
const MAX_UNCOMPRESSED_MANIFEST_BYTES = 4 * 1024 * 1024; // 4 MB zip-bomb safety cap

async function extractZipManifestText(bytes: Uint8Array): Promise<string> {
  if (bytes.length < 30 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) return '';
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder('utf-8', { fatal: false });
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break;
    const method = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLen + extraLen;
    if (dataStart > bytes.length || dataStart + compressedSize > bytes.length) break;

    const entryName = decoder.decode(bytes.subarray(nameStart, nameStart + nameLen));
    if (entryName === 'AndroidManifest.xml' && compressedSize > 0) {
      const entryData = bytes.subarray(dataStart, dataStart + compressedSize);
      if (method === 0 && entryData.length <= MAX_UNCOMPRESSED_MANIFEST_BYTES) {
        return `${new TextDecoder('latin1').decode(entryData)}\n${new TextDecoder('utf-16le', { fatal: false }).decode(entryData)}`;
      }
      if (method === 8 && typeof DecompressionStream === 'function') {
        const stream = new Blob([new Uint8Array(entryData)])
          .stream()
          .pipeThrough(new DecompressionStream('deflate-raw'));
        const reader = stream.getReader();
        const chunks: Uint8Array[] = [];
        let total = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > MAX_UNCOMPRESSED_MANIFEST_BYTES) {
            await reader.cancel().catch(() => {});
            break;
          }
          chunks.push(value);
        }
        const merged = new Uint8Array(total <= MAX_UNCOMPRESSED_MANIFEST_BYTES ? total : 0);
        if (merged.byteLength > 0) {
          let pos = 0;
          for (const c of chunks) {
            merged.set(c, pos);
            pos += c.byteLength;
          }
          return `${new TextDecoder('latin1').decode(merged)}\n${new TextDecoder('utf-16le', { fatal: false }).decode(merged)}`;
        }
      }
      break;
    }

    if (compressedSize === 0) break;
    offset = dataStart + compressedSize;
  }
  return '';
}

const PERMISSION_META: Array<{
  key: AppPermissionKey;
  icon: React.ComponentType<{ className?: string }>;
  hint: string;
  identifiers: string[];
}> = [
  {
    key: 'camera',
    icon: Camera,
    hint: 'Photos, video, or QR scanning',
    identifiers: ['android.permission.CAMERA'],
  },
  {
    key: 'microphone',
    icon: Mic,
    hint: 'Voice notes and audio recording',
    identifiers: ['android.permission.RECORD_AUDIO'],
  },
  {
    key: 'location',
    icon: MapPin,
    hint: 'GPS or approximate area',
    identifiers: [
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_BACKGROUND_LOCATION',
    ],
  },
  {
    key: 'contacts',
    icon: Users,
    hint: 'Saved phone numbers and emails',
    identifiers: ['android.permission.READ_CONTACTS', 'android.permission.WRITE_CONTACTS'],
  },
  {
    key: 'sms',
    icon: MessageSquare,
    hint: 'Text messages and OTP codes',
    identifiers: ['android.permission.READ_SMS', 'android.permission.RECEIVE_SMS'],
  },
  {
    key: 'accessibility',
    icon: Accessibility,
    hint: 'Reads screen and performs taps',
    identifiers: ['android.permission.BIND_ACCESSIBILITY_SERVICE'],
  },
  {
    key: 'notifications',
    icon: Bell,
    hint: 'Reads alerts from other apps',
    identifiers: [
      'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE',
      'android.permission.POST_NOTIFICATIONS',
    ],
  },
  {
    key: 'storage',
    icon: HardDrive,
    hint: 'Device files, photos, and receipts',
    identifiers: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.MANAGE_EXTERNAL_STORAGE',
    ],
  },
  {
    key: 'phone',
    icon: Phone,
    hint: 'Call logs, status, and phone calls',
    identifiers: [
      'android.permission.READ_PHONE_STATE',
      'android.permission.CALL_PHONE',
      'android.permission.READ_CALL_LOG',
    ],
  },
  {
    key: 'overlay',
    icon: Layers,
    hint: 'Draws pop-ups over other apps',
    identifiers: ['android.permission.SYSTEM_ALERT_WINDOW'],
  },
];

const QUICK_PRESET_LABELS: Record<string, string> = {
  'preset-calc-contacts': 'Calculator + Contacts',
  'preset-torch-sms': 'Flashlight + SMS',
  'preset-nav-location': 'Navigation + Location',
  'preset-trojan': 'Suspicious Permission Pattern',
};

function matchesPreset(
  category: AppCategoryKey,
  selected: AppPermissionKey[],
  preset: (typeof APP_ANALYSER_PRESETS)[number]
): boolean {
  if (category !== preset.category) return false;
  if (selected.length !== preset.permissions.length) return false;
  return preset.permissions.every((p) => selected.includes(p));
}

function buildRecommendedActions(
  overallLevel: 'reasonable' | 'review' | 'excessive',
  mismatchKeys: AppPermissionKey[]
): string[] {
  const actions: string[] = [];
  if (mismatchKeys.includes('accessibility') || mismatchKeys.includes('overlay')) {
    actions.push(
      'Disable Accessibility and overlay access immediately for any app that does not strictly need them.'
    );
  }
  if (mismatchKeys.includes('sms') || mismatchKeys.includes('notifications')) {
    actions.push(
      'Revoke SMS and Notification Access so other apps cannot read one-time passcodes (OTPs).'
    );
  }
  if (overallLevel === 'excessive') {
    actions.push(
      'Avoid installing or uninstall apps requesting unrelated sensitive permissions, especially from outside official app stores.'
    );
  } else if (overallLevel === 'review') {
    actions.push(
      'Switch optional permissions to "Only while using the app" or deny ones you do not need.'
    );
  } else {
    actions.push(
      'Review permissions periodically in Android Settings and grant access only while actively using the app.'
    );
  }
  actions.push('Confirm developer details and recent reviews in Google Play before installing.');
  return actions;
}

export function AppPermissionTab({ onReportReady, onClear }: AppPermissionTabProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const [category, setCategory] = useState<AppCategoryKey>('flashlight');
  const [selected, setSelected] = useState<AppPermissionKey[]>(['camera', 'sms']);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [analyzedSnapshot, setAnalyzedSnapshot] = useState<{
    category: AppCategoryKey;
    permissions: AppPermissionKey[];
  } | null>(null);

  const [manifestExpanded, setManifestExpanded] = useState(false);
  const [showTechDetails, setShowTechDetails] = useState(false);
  const [manifestName, setManifestName] = useState<string | null>(null);
  const [rawPermissions, setRawPermissions] = useState<string[]>([]);
  const [manifestError, setManifestError] = useState<string | null>(null);

  const activeCategoryLabel =
    APP_ANALYSER_CATEGORIES.find((c) => c.key === category)?.label || category;

  const isDirty = useMemo(() => {
    if (!analyzedSnapshot) return false;
    if (analyzedSnapshot.category !== category) return true;
    if (analyzedSnapshot.permissions.length !== selected.length) return true;
    return selected.some((p) => !analyzedSnapshot.permissions.includes(p));
  }, [analyzedSnapshot, category, selected]);

  const displayedAnalysis = useMemo(() => {
    const target = analyzedSnapshot || { category, permissions: selected };
    return analyzeAppPermissions(target.category, target.permissions);
  }, [analyzedSnapshot, category, selected]);

  const mismatches = useMemo(
    () =>
      displayedAnalysis.evaluations.filter(
        (ev) => ev.verdict === 'critical' || ev.verdict === 'unnecessary'
      ),
    [displayedAnalysis]
  );

  const matched = useMemo(
    () =>
      displayedAnalysis.evaluations.filter(
        (ev) => ev.verdict === 'expected' || ev.verdict === 'optional'
      ),
    [displayedAnalysis]
  );

  const recommendedActions = useMemo(
    () =>
      buildRecommendedActions(
        displayedAnalysis.overallLevel,
        mismatches.map((m) => m.key)
      ),
    [displayedAnalysis.overallLevel, mismatches]
  );

  const togglePermission = (key: AppPermissionKey) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const applyPreset = (preset: (typeof APP_ANALYSER_PRESETS)[number]) => {
    setCategory(preset.category);
    setSelected([...preset.permissions]);
    setManifestName(null);
    setRawPermissions([]);
    setManifestError(null);
  };

  const handleAnalyze = () => {
    const snapshot = { category, permissions: [...selected] };
    setAnalyzedSnapshot(snapshot);
    setHasAnalyzed(true);
    setShowTechDetails(false);

    const report = buildUnifiedThreatReport({
      permissionInput: snapshot,
    });
    onReportReady(report);

    window.setTimeout(() => {
      summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleResetAll = () => {
    setCategory('flashlight');
    setSelected(['camera', 'sms']);
    setHasAnalyzed(false);
    setAnalyzedSnapshot(null);
    setShowTechDetails(false);
    setManifestName(null);
    setRawPermissions([]);
    setManifestError(null);
    if (fileRef.current) fileRef.current.value = '';
    onClear?.();
  };

  const handleManifestFile = async (file: File | undefined) => {
    if (!file) return;
    setManifestError(null);
    setManifestExpanded(true);

    if (file.size <= 0) {
      setManifestError('The selected file is empty. Choose a valid AndroidManifest.xml, .txt, or .apk file.');
      return;
    }

    if (file.size > MAX_MANIFEST_BYTES) {
      setManifestError('File exceeds the 25 MB limit for in-browser reading.');
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.xml') && !lower.endsWith('.txt') && !lower.endsWith('.apk')) {
      setManifestError('Choose an AndroidManifest.xml, .txt, or .apk file.');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      // Read compressed APK AndroidManifest.xml (bounded in browser memory) + raw printable strings.
      // Files are never uploaded, installed, or executed.
      const zipManifestText = lower.endsWith('.apk') ? await extractZipManifestText(bytes).catch(() => '') : '';
      const asciiText = new TextDecoder('latin1').decode(bytes);
      const utf16Text = new TextDecoder('utf-16le', { fatal: false }).decode(bytes);
      const extracted = extractPermissionsFromManifestText(
        `${zipManifestText}\n${asciiText}\n${utf16Text}`
      );

      setManifestName(file.name);
      setRawPermissions(extracted.rawPermissions);

      if (extracted.matchedAppKeys.length > 0) {
        setSelected(extracted.matchedAppKeys);
      } else {
        setManifestError(
          'No readable permission strings found (compressed or encrypted APKs may hide them). Select permissions manually below.'
        );
      }
    } catch {
      setManifestError('Could not read file metadata in this browser.');
    }
  };

  const selectedIdentifiers = useMemo(() => {
    const keys = analyzedSnapshot?.permissions || selected;
    const fromCards = PERMISSION_META.filter((m) => keys.includes(m.key)).flatMap((m) =>
      m.identifiers.map((id) => ({ label: PERMISSION_LABELS[m.key], id }))
    );
    return fromCards;
  }, [analyzedSnapshot, selected]);

  const riskBadgeClasses =
    displayedAnalysis.overallLevel === 'excessive'
      ? 'border-[var(--cs-danger)]/40 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]'
      : displayedAnalysis.overallLevel === 'review'
      ? 'border-[var(--cs-bronze)]/50 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
      : 'border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]';

  const riskLabel =
    displayedAnalysis.overallLevel === 'excessive'
      ? 'High Mismatch Risk'
      : displayedAnalysis.overallLevel === 'review'
      ? 'Review Recommended'
      : 'Generally Aligned';

  return (
    <div className="space-y-4">
      {/* Compact Purpose Dropdown */}
      <div className="space-y-1.5">
        <label
          htmlFor="app-category-select"
          className="block text-sm font-medium text-[var(--cs-ink)]"
        >
          App Category / Stated Purpose
        </label>
        <select
          id="app-category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value as AppCategoryKey)}
          className="cs-input w-full px-3.5 py-2.5 text-sm transition-colors"
        >
          {APP_ANALYSER_CATEGORIES.map((cat) => (
            <option key={cat.key} value={cat.key}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Compact Quick-Selection Presets */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick permission examples">
        {APP_ANALYSER_PRESETS.map((preset) => {
          const active = matchesPreset(category, selected, preset);
          const displayLabel = QUICK_PRESET_LABELS[preset.id] || preset.label;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => applyPreset(preset)}
              className={`rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-bronze)]/60 hover:text-[var(--cs-ink)]'
              }`}
            >
              {displayLabel}
            </button>
          );
        })}
      </div>

      {/* Optional Expandable APK / Manifest Metadata Extraction */}
      <div className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] transition-colors">
        <button
          type="button"
          aria-expanded={manifestExpanded}
          onClick={() => setManifestExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-bg)]/50 transition-colors rounded-lg"
        >
          <span className="flex items-center gap-2 min-w-0">
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
            <span className="truncate">Optional: Extract from APK or Manifest</span>
            {manifestName && (
              <span className="font-mono text-[10px] text-[var(--cs-sage-deep)] shrink-0">
                Loaded
              </span>
            )}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[var(--cs-muted)] transition-transform duration-200 ${
              manifestExpanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {manifestExpanded && (
          <div className="border-t border-[var(--cs-border)] px-3.5 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] leading-snug text-[var(--cs-muted)]">
                Reads file metadata locally in your browser (max 25 MB). Never uploaded, installed, or run.
              </p>
              <input
                ref={fileRef}
                type="file"
                accept=".xml,.txt,.apk"
                className="sr-only"
                id="manifest-upload"
                onChange={(e) => {
                  handleManifestFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="cs-btn-secondary px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Read File
              </button>
            </div>

            {manifestName && (
              <p className="text-[11px] text-[var(--cs-sage-deep)]">
                Read <span className="font-mono">{manifestName}</span> · {rawPermissions.length} identifier
                {rawPermissions.length === 1 ? '' : 's'} found.
              </p>
            )}

            {manifestError && (
              <p className="flex items-start gap-1.5 text-[11px] text-[var(--cs-bronze-deep)]">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{manifestError}</span>
              </p>
            )}

            {rawPermissions.length > 0 && (
              <details className="rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] px-2.5 py-1.5">
                <summary className="cursor-pointer text-[11px] font-medium text-[var(--cs-muted)] hover:text-[var(--cs-ink)]">
                  View raw manifest identifiers ({rawPermissions.length})
                </summary>
                <pre className="mt-2 max-h-28 overflow-auto font-mono text-[10px] leading-relaxed text-[var(--cs-muted)]">
                  {rawPermissions.join('\n')}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>

      {/* Permission Cards Grid (2 cols desktop, 1 col mobile) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--cs-muted)]">
            Permissions
          </p>
          <div className="flex items-center gap-2.5">
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => setSelected([])}
                className="text-[11px] text-[var(--cs-muted)] underline-offset-2 hover:text-[var(--cs-ink)] hover:underline transition-colors"
              >
                Clear
              </button>
            )}
            {(hasAnalyzed || manifestName || manifestError || category !== 'flashlight' || selected.length > 0) && (
              <button
                type="button"
                onClick={handleResetAll}
                className="text-[11px] text-[var(--cs-muted)] underline-offset-2 hover:text-[var(--cs-ink)] hover:underline transition-colors"
              >
                Reset
              </button>
            )}
            <span
              aria-live="polite"
              className="rounded-full border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[var(--cs-ink)]"
            >
              {selected.length} selected
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {PERMISSION_META.map((item) => {
            const Icon = item.icon;
            const checked = selected.includes(item.key);
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={checked}
                onClick={() => togglePermission(item.key)}
                className={`group relative flex items-start gap-2.5 rounded-lg border p-3 text-left transition-all duration-150 active:scale-[0.99] ${
                  checked
                    ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)] shadow-xs'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)]/55 hover:bg-[var(--cs-paper)]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 ${
                    checked
                      ? 'border-[var(--cs-bronze)]/40 bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] group-hover:text-[var(--cs-ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 pr-4">
                  <p className="text-xs font-semibold leading-snug text-[var(--cs-ink)]">
                    {PERMISSION_LABELS[item.key]}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--cs-muted)]">
                    {item.hint}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={`absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-150 ${
                    checked
                      ? 'border-[var(--cs-bronze-deep)] bg-[var(--cs-bronze-deep)] text-[var(--cs-paper)] scale-100'
                      : 'border-[var(--cs-border-strong)] bg-transparent scale-95 opacity-60 group-hover:opacity-100'
                  }`}
                >
                  {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Prominent Analyze Action */}
      <div className="space-y-1.5 pt-1">
        <button
          type="button"
          onClick={handleAnalyze}
          className="cs-btn-primary w-full justify-center py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-150 active:scale-[0.99]"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Analyze Permissions
        </button>
        {hasAnalyzed && isDirty && (
          <p className="text-center text-[11px] text-[var(--cs-bronze-deep)]">
            Selection changed — click Analyze Permissions to refresh results.
          </p>
        )}
      </div>

      {/* Concise Inline Risk Summary (revealed after clicking Analyze Permissions) */}
      {hasAnalyzed && (
        <div
          ref={summaryRef}
          className="space-y-3 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 transition-all duration-200"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="cs-mono-label text-[var(--cs-muted-subtle)]">
                Risk Summary · {APP_ANALYSER_CATEGORIES.find((c) => c.key === analyzedSnapshot?.category)?.label || activeCategoryLabel}
              </p>
              <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--cs-ink)]">
                {displayedAnalysis.riskScore}
                <span className="text-xs font-normal text-[var(--cs-muted)]">/100</span>
              </p>
            </div>
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${riskBadgeClasses}`}
            >
              {riskLabel}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
            {displayedAnalysis.summary}
          </p>

          {displayedAnalysis.evaluations.length > 0 && (
            <div className="space-y-2 border-t border-[var(--cs-border)] pt-3">
              {mismatches.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--cs-danger)]">
                    Permission-Purpose Mismatches ({mismatches.length})
                  </p>
                  <ul className="space-y-1.5">
                    {mismatches.map((ev) => (
                      <li
                        key={ev.key}
                        className="flex items-start gap-2 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-2.5 text-xs"
                      >
                        {ev.verdict === 'critical' ? (
                          <AlertOctagon
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-danger)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <AlertTriangle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]"
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[var(--cs-ink)]">{ev.label}</span>
                            <span
                              className={`text-[10px] font-semibold uppercase ${
                                ev.verdict === 'critical'
                                  ? 'text-[var(--cs-danger)]'
                                  : 'text-[var(--cs-bronze-deep)]'
                              }`}
                            >
                              {ev.verdict === 'critical' ? 'Critical' : 'Unnecessary'}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug text-[var(--cs-muted)]">
                            {ev.reason}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {matched.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--cs-sage-deep)]">
                    Expected / Optional ({matched.length})
                  </p>
                  <ul className="space-y-1">
                    {matched.map((ev) => (
                      <li
                        key={ev.key}
                        className="flex items-start gap-2 text-[11px] text-[var(--cs-muted)]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-sage-deep)]"
                          aria-hidden="true"
                        />
                        <span>
                          <strong className="font-medium text-[var(--cs-ink)]">{ev.label}:</strong>{' '}
                          {ev.reason}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5 border-t border-[var(--cs-border)] pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--cs-muted)]">
              Recommended Actions
            </p>
            <ul className="space-y-1 text-[11px] leading-snug text-[var(--cs-ink)]">
              {recommendedActions.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3 w-3 shrink-0 text-[var(--cs-sage-deep)]"
                    aria-hidden="true"
                  />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>

          {selectedIdentifiers.length > 0 && (
            <div className="border-t border-[var(--cs-border)] pt-2">
              <button
                type="button"
                aria-expanded={showTechDetails}
                onClick={() => setShowTechDetails((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--cs-muted)] hover:text-[var(--cs-ink)] transition-colors"
              >
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    showTechDetails ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                {showTechDetails ? 'Hide' : 'Show'} technical Android identifiers
              </button>
              {showTechDetails && (
                <ul className="mt-2 space-y-1 rounded-md border border-[var(--cs-border)] bg-[var(--cs-paper)] p-2.5 font-mono text-[10px] text-[var(--cs-muted)]">
                  {selectedIdentifiers.map((row) => (
                    <li key={row.id} className="break-all">
                      <span className="font-sans font-medium text-[var(--cs-ink)]">{row.label}:</span>{' '}
                      {row.id}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Required Educational Disclaimer */}
      <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--cs-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
        <span>This is an educational permission-risk assessment, not a complete malware scan.</span>
      </p>
    </div>
  );
}
