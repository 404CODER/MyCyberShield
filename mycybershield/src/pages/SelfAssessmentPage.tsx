import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  RotateCcw,
  Save,
  Shield,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../data/cybershieldData';
import {
  SELF_ASSESSMENT_LEVEL_META,
  SELF_ASSESSMENT_QUESTIONS,
} from '../data/selfAssessmentData';
import type {
  RouteId,
  SelfAssessmentLevel,
  SelfAssessmentRecord,
} from '../types/cybershield';
import {
  computeSelfAssessmentResult,
  formatSelfAssessmentReportText,
} from '../utils/security';
import { GlassCard, ModuleHeroBanner, ProgressBar } from '../components/CyberUI';
import { ReadAloudButton, useAccessibility } from '../context/AccessibilityContext';

interface SelfAssessmentPageProps {
  isSignedIn: boolean;
  savedHistory: SelfAssessmentRecord[];
  onSaveWithConsent: (
    payload: Omit<SelfAssessmentRecord, 'id' | 'ownerUid' | 'createdAt'>
  ) => Promise<void>;
  onDeleteSaved: (id: string) => Promise<void>;
  onNavigate: (route: RouteId) => void;
}

type Stage = 'intro' | 'active' | 'results';

function formatSavedDate(value?: string | number): string {
  if (!value) return 'Just now';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getLevelStyle(level: SelfAssessmentLevel) {
  if (level === 'Strong Cyber Awareness') {
    return {
      text: 'text-[var(--cs-sage-deep)]',
      stroke: '#6F9669',
      bar: '#345631',
      border: 'border-[var(--cs-sage-deep)]/40',
      surface: 'bg-[var(--cs-sage-soft)]',
      Icon: ShieldCheck,
    };
  }
  if (level === 'Moderate Protection') {
    return {
      text: 'text-[var(--cs-bronze-deep)]',
      stroke: '#B58A62',
      bar: '#8A5B20',
      border: 'border-[var(--cs-bronze)]/55',
      surface: 'bg-[var(--cs-bronze-soft)]',
      Icon: Shield,
    };
  }
  return {
    text: 'text-[var(--cs-danger)]',
    stroke: '#8B332E',
    bar: '#8B332E',
    border: 'border-[var(--cs-danger)]/45',
    surface: 'bg-[var(--cs-danger-soft)]',
    Icon: AlertTriangle,
  };
}

function ScoreGauge({
  percent,
  score,
  total,
  level,
}: {
  percent: number;
  score: number;
  total: number;
  level: SelfAssessmentLevel;
}) {
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const targetOffset = circumference - (clamped / 100) * circumference;
  const style = getLevelStyle(level);

  const [offset, setOffset] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return targetOffset;
    }
    return circumference;
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setOffset(targetOffset);
      return;
    }
    setOffset(circumference);
    const raf = requestAnimationFrame(() => setOffset(targetOffset));
    return () => cancelAnimationFrame(raf);
  }, [targetOffset, circumference]);

  return (
    <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
      <svg
        className="h-full w-full -rotate-90"
        viewBox="0 0 160 160"
        role="img"
        aria-label={`Cyber safety score ${clamped} percent, ${score} out of ${total}`}
      >
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="var(--cs-border)"
          strokeWidth="12"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={style.stroke}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-semibold tabular-nums text-[var(--cs-ink)]">
          {clamped}%
        </span>
        <span className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
          {score} / {total} yes
        </span>
      </div>
    </div>
  );
}

export function SelfAssessmentPage({
  isSignedIn,
  savedHistory,
  onSaveWithConsent,
  onDeleteSaved,
  onNavigate,
}: SelfAssessmentPageProps) {
  const { t, stopSpeaking } = useAccessibility();
  const questions = SELF_ASSESSMENT_QUESTIONS;
  const totalQuestions = questions.length;

  const getLocalizedQuestion = useCallback(
    (q: (typeof SELF_ASSESSMENT_QUESTIONS)[number]) => {
      const tr = t.selfAssessment.questions[q.id];
      return {
        question: tr?.question || q.question,
        helperContext: tr?.helperContext || q.helperContext,
        whyItMatters: tr?.whyItMatters || q.whyItMatters,
        recommendation: tr?.recommendation || q.recommendation,
        domainLabel: t.selfAssessment.domains[q.domain] || q.domain,
      };
    },
    [t]
  );

  const [stage, setStage] = useState<Stage>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [consentChecked, setConsentChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedCurrentRun, setSavedCurrentRun] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const answeredCount = useMemo(
    () => questions.filter((q) => typeof answers[q.id] === 'boolean').length,
    [answers, questions]
  );

  const evaluation = useMemo(
    () => computeSelfAssessmentResult(answers, questions),
    [answers, questions]
  );

  const startFresh = useCallback(() => {
    setAnswers({});
    setCurrentIndex(0);
    setConsentChecked(false);
    setSavedCurrentRun(false);
    setSaveError(null);
    setDownloadedNotice(false);
    setStage('active');
  }, []);

  const handleSelectAnswer = useCallback(
    (value: boolean) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    },
    [currentQuestion]
  );

  const handleNext = useCallback(() => {
    if (currentAnswer === undefined) return;
    stopSpeaking();
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setConsentChecked(false);
      setSavedCurrentRun(false);
      setSaveError(null);
      setStage('results');
    }
  }, [currentAnswer, currentIndex, totalQuestions, stopSpeaking]);

  const handlePrev = useCallback(() => {
    stopSpeaking();
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex, stopSpeaking]);

  // Keyboard navigation during active assessment
  useEffect(() => {
    if (stage !== 'active') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        handleSelectAnswer(true);
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        handleSelectAnswer(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'Enter' && currentAnswer !== undefined) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, currentAnswer, handleSelectAnswer, handlePrev, handleNext]);

  const handleDownloadReport = () => {
    const content = formatSelfAssessmentReportText(evaluation, new Date());
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `cybershield-safety-report-${stamp}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadedNotice(true);
    setTimeout(() => setDownloadedNotice(false), 3000);
  };

  const handleSaveResult = async () => {
    if (!consentChecked || savedCurrentRun) return;
    setSaveError(null);
    setSaving(true);
    try {
      await onSaveWithConsent({
        score: evaluation.score,
        total: evaluation.total,
        percent: evaluation.percent,
        level: evaluation.level,
        weakHabitIds: evaluation.weakHabits.map((h) => h.id),
        consentGiven: true,
      });
      setSavedCurrentRun(true);
    } catch {
      setSaveError('Unable to save your assessment right now. You can still download your report below.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEntry = async (id?: string) => {
    if (!id) return;
    setDeletingId(id);
    try {
      await onDeleteSaved(id);
    } finally {
      setDeletingId(null);
    }
  };

  const levelMeta = SELF_ASSESSMENT_LEVEL_META[evaluation.level];
  const levelStyle = getLevelStyle(evaluation.level);
  const LevelIcon = levelStyle.Icon;

  const renderSavedHistory = () => {
    if (savedHistory.length === 0) return null;
    return (
      <GlassCard className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-base font-semibold text-[var(--cs-ink)]">{t.selfAssessment.savedHistoryTitle}</h2>
            <p className="text-xs text-[var(--cs-muted)]">
              {isSignedIn
                ? 'Stored privately in your account with your explicit consent.'
                : 'Stored locally on this device with your explicit consent.'}
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
            {savedHistory.length} saved
          </span>
        </div>

        <div className="divide-y divide-[var(--cs-border)]">
          {savedHistory.map((item) => {
            const st = getLevelStyle(item.level);
            return (
              <div
                key={item.id || `${item.createdAt}-${item.score}`}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-mono font-semibold tabular-nums text-[var(--cs-ink)]">
                      {item.percent}%
                    </span>
                    <span aria-hidden="true" className="text-[var(--cs-muted-subtle)]">
                      ·
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
                      {item.score}/{item.total} yes
                    </span>
                    <span aria-hidden="true" className="text-[var(--cs-muted-subtle)]">
                      ·
                    </span>
                    <span className={`text-xs font-medium ${st.text}`}>
                      {t.selfAssessment.levels[item.level]?.label || item.level}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--cs-muted)]">
                    {formatSavedDate(item.createdAt)} ·{' '}
                    {item.weakHabitIds.length === 0
                      ? t.selfAssessment.allGoodTitle
                      : `${item.weakHabitIds.length} ${t.selfAssessment.weakPractices}`}
                  </p>
                </div>

                {item.id && (
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => void handleDeleteEntry(item.id)}
                    aria-label={t.common.delete}
                    className="inline-flex items-center gap-1 self-start rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1.5 text-xs text-[var(--cs-muted)] hover:border-[var(--cs-danger)]/45 hover:bg-[var(--cs-danger-soft)] hover:text-[var(--cs-danger)] disabled:opacity-50 sm:self-center whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.delete}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </GlassCard>
    );
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Intro View */}
      {stage === 'intro' && (
        <>
          <ModuleHeroBanner
            imageSrc={ASSETS.selfAssessment}
            imageAlt="Translucent smoked-glass concentric security shields and checklist planes"
            kicker={t.selfAssessment.heroKicker}
            title={t.selfAssessment.heroTitle}
            description={t.selfAssessment.heroDesc}
          >
            <button
              type="button"
              onClick={startFresh}
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#A9C9A3] px-6 py-2.5 text-sm font-semibold text-[#171A19] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <span>{t.selfAssessment.startBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[rgba(244,240,232,0.28)] bg-transparent px-5 py-2.5 text-sm font-medium text-[#F4F0E8] transition-colors hover:bg-[rgba(244,240,232,0.1)] whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="h-4 w-4 text-[#A9C9A3]" aria-hidden="true" />
              {t.selfAssessment.tryQuizBtn}
            </button>
          </ModuleHeroBanner>

          {/* 3-Item Overview Strip */}
          <div className="grid gap-4 md:grid-cols-3">
            <GlassCard className="p-5 space-y-1.5">
              <p className="font-mono text-xs tabular-nums text-[var(--cs-bronze-deep)]">{t.selfAssessment.card1Label}</p>
              <h2 className="text-base font-semibold text-[var(--cs-ink)]">{t.selfAssessment.card1Title}</h2>
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                {t.selfAssessment.card1Desc}
              </p>
            </GlassCard>

            <GlassCard className="p-5 space-y-1.5">
              <p className="text-xs font-medium text-[var(--cs-sage-deep)]">{t.selfAssessment.card2Label}</p>
              <h2 className="text-base font-semibold text-[var(--cs-ink)]">{t.selfAssessment.card2Title}</h2>
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                {t.selfAssessment.card2Desc}
              </p>
            </GlassCard>

            <GlassCard className="p-5 space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-bronze-deep)]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {t.selfAssessment.card3Label}
              </p>
              <h2 className="text-base font-semibold text-[var(--cs-ink)]">{t.selfAssessment.card3Title}</h2>
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                {t.selfAssessment.card3Desc}
              </p>
            </GlassCard>
          </div>

          {/* Performance Levels Legend */}
          <GlassCard className="p-6 space-y-4">
            <h2 className="text-base font-semibold text-[var(--cs-ink)]">{t.selfAssessment.classificationTitle}</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {(
                [
                  'Needs Improvement',
                  'Moderate Protection',
                  'Strong Cyber Awareness',
                ] as SelfAssessmentLevel[]
              ).map((lvl) => {
                const st = getLevelStyle(lvl);
                const Icon = st.Icon;
                const info = SELF_ASSESSMENT_LEVEL_META[lvl];
                const trLvl = t.selfAssessment.levels[lvl];
                return (
                  <div
                    key={lvl}
                    className={`rounded-xl border ${st.border} ${st.surface} p-4 space-y-1.5`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${st.text}`}>
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {trLvl.label}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
                        {info.range}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{trLvl.summary}</p>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {renderSavedHistory()}
        </>
      )}

      {/* Active Question Stage (one question at a time) */}
      {stage === 'active' && currentQuestion && (() => {
        const loc = getLocalizedQuestion(currentQuestion);
        return (
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Header & Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => { stopSpeaking(); setStage('intro'); }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-muted)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t.selfAssessment.backOverview}
              </button>
              <span className="font-mono text-xs tabular-nums text-[var(--cs-muted)]">
                {t.selfAssessment.questionOf} {currentIndex + 1} / {totalQuestions}
              </span>
            </div>

            <ProgressBar
              value={answeredCount}
              max={totalQuestions}
              label={`${answeredCount}/${totalQuestions}`}
              tone="cyan"
            />

            {/* Step Selector Dots */}
            <div
              className="flex flex-wrap items-center gap-1.5 pt-1"
              role="group"
              aria-label={t.selfAssessment.questionOf}
            >
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      if (idx <= currentIndex || typeof ans === 'boolean' || typeof answers[questions[idx - 1]?.id] === 'boolean') {
                        stopSpeaking();
                        setCurrentIndex(idx);
                      }
                    }}
                    aria-label={`${t.selfAssessment.questionOf} ${idx + 1}${ans === true ? ` (${t.common.yes})` : ans === false ? ` (${t.common.no})` : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs tabular-nums transition-colors ${
                      isCurrent
                        ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)] font-semibold'
                        : ans === true
                        ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                        : ans === false
                        ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:border-[var(--cs-border-strong)] hover:text-[var(--cs-ink)]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Focused Question Card */}
          <GlassCard className="p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
                  <span className="font-medium text-[var(--cs-bronze-deep)]">{loc.domainLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {currentIndex + 1}/{totalQuestions}
                  </span>
                </div>
                <ReadAloudButton
                  speechKey={`sa-q-${currentQuestion.id}`}
                  text={`${loc.question}. ${loc.helperContext}`}
                />
              </div>

              <h1
                className="text-2xl font-semibold leading-snug tracking-tight text-[var(--cs-ink)] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                {loc.question}
              </h1>

              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
                {loc.helperContext}
              </p>
            </div>

            {/* Yes / No Decision Buttons */}
            <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label={loc.question}>
              <button
                type="button"
                role="radio"
                aria-checked={currentAnswer === true}
                onClick={() => handleSelectAnswer(true)}
                className={`flex min-h-[68px] items-center justify-between gap-3 rounded-lg border px-5 py-4 text-left transition-all ${
                  currentAnswer === true
                    ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-ink)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-sage-deep)]/40 hover:bg-[var(--cs-sage-soft)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <CheckCircle2
                    className={`h-6 w-6 shrink-0 ${
                      currentAnswer === true ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block text-base font-semibold">{t.common.yes}</span>
                    <span className="block text-xs text-[var(--cs-muted)]">{t.selfAssessment.yesSub}</span>
                  </span>
                </span>
                <span className="hidden font-mono text-[11px] text-[var(--cs-muted-subtle)] sm:inline">Y</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={currentAnswer === false}
                onClick={() => handleSelectAnswer(false)}
                className={`flex min-h-[68px] items-center justify-between gap-3 rounded-lg border px-5 py-4 text-left transition-all ${
                  currentAnswer === false
                    ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)]/55 hover:bg-[var(--cs-bronze-soft)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <XCircle
                    className={`h-6 w-6 shrink-0 ${
                      currentAnswer === false ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block text-base font-semibold">{t.common.no}</span>
                    <span className="block text-xs text-[var(--cs-muted)]">{t.selfAssessment.noSub}</span>
                  </span>
                </span>
                <span className="hidden font-mono text-[11px] text-[var(--cs-muted-subtle)] sm:inline">N</span>
              </button>
            </div>

            {/* Contextual Insight Reveal after answering */}
            {currentAnswer !== undefined && (
              <div
                aria-live="polite"
                className={`rounded-xl border p-4 text-xs leading-relaxed ${
                  currentAnswer
                    ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                    : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                }`}
              >
                <p className="font-semibold text-[var(--cs-ink)] mb-1">
                  {currentAnswer
                    ? t.selfAssessment.goodHabit
                    : t.selfAssessment.needsAttention}
                </p>
                <p className="text-[var(--cs-ink)]">
                  {currentAnswer ? loc.whyItMatters : loc.recommendation}
                </p>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cs-border)] pt-5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={handlePrev}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {t.common.previous}
              </button>

              <button
                type="button"
                disabled={currentAnswer === undefined}
                onClick={handleNext}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2 text-xs font-semibold text-[var(--cs-bg)] transition-colors hover:opacity-90 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIndex < totalQuestions - 1
                    ? t.selfAssessment.nextQuestion
                    : t.selfAssessment.seeResults}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </GlassCard>

          <p className="text-center text-xs text-[var(--cs-muted)]">
            Keyboard shortcuts: Y ({t.common.yes}), N ({t.common.no}), ← ({t.common.previous}), Enter ({t.common.next}).
          </p>
        </div>
        );
      })()}

      {/* Results Dashboard */}
      {stage === 'results' && (
        <div className="space-y-8">
          {/* Score & Classification Hero Card */}
          <GlassCard className={`p-6 sm:p-8 ${levelStyle.border}`}>
            <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                <ScoreGauge
                  percent={evaluation.percent}
                  score={evaluation.score}
                  total={evaluation.total}
                  level={evaluation.level}
                />

                <div className="space-y-2.5 text-center sm:text-left max-w-xl">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${levelStyle.text}`}
                    >
                      <LevelIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.selfAssessment.levels[evaluation.level].label}</span>
                      <span className="text-[var(--cs-muted-subtle)]" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-[var(--cs-muted)]">
                        {levelMeta.range}
                      </span>
                    </div>
                    <ReadAloudButton
                      speechKey="sa-results"
                      text={`${t.selfAssessment.scoreHeading}: ${evaluation.percent}%. ${t.selfAssessment.levels[evaluation.level].label}. ${t.selfAssessment.levels[evaluation.level].summary}`}
                    />
                  </div>

                  <h1 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
                    {t.selfAssessment.scoreHeading}: {evaluation.percent}%
                  </h1>

                  <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
                    {t.selfAssessment.levels[evaluation.level].summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-xs text-[var(--cs-muted)] sm:justify-start">
                    <span className="font-mono tabular-nums text-[var(--cs-sage-deep)]">
                      {evaluation.strongHabits.length} {t.selfAssessment.strongHabits}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[var(--cs-bronze-deep)]">
                      {evaluation.weakHabits.length} {t.selfAssessment.weakPractices}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {t.common.downloadReport}
                </button>
                <button
                  type="button"
                  onClick={startFresh}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.common.retake}
                </button>
              </div>
            </div>

            {downloadedNotice && (
              <p className="mt-4 text-xs text-[var(--cs-sage-deep)] text-center md:text-left">
                {t.selfAssessment.reportDownloaded}
              </p>
            )}
          </GlassCard>

          {/* Consent-Gated Storage Panel */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[var(--cs-ink)]">
                  {t.selfAssessment.consentTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                  {t.selfAssessment.consentDesc}
                </p>
              </div>
            </div>

            {savedCurrentRun ? (
              <div className="flex items-center gap-2 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-3.5 text-xs text-[var(--cs-sage-deep)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.selfAssessment.savedHistoryTitle} ({evaluation.percent}%)
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5 text-xs leading-relaxed text-[var(--cs-ink)]">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[var(--cs-border-strong)] bg-[var(--cs-paper)] text-[var(--cs-bronze-deep)] focus:ring-[var(--cs-bronze)] shrink-0"
                  />
                  <span>
                    {t.selfAssessment.consentCheckbox} ({evaluation.percent}% · {t.selfAssessment.levels[evaluation.level].label})
                  </span>
                </label>

                {saveError && <p className="text-xs text-[var(--cs-danger)]">{saveError}</p>}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={!consentChecked || saving}
                    onClick={() => void handleSaveResult()}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] disabled:opacity-45 whitespace-nowrap shrink-0"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {isSignedIn ? t.selfAssessment.saveAccount : t.selfAssessment.saveDevice}
                  </button>

                  {!isSignedIn && (
                    <button
                      type="button"
                      onClick={() => onNavigate('login')}
                      className="text-xs font-medium text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
                    >
                      {t.signIn}
                    </button>
                  )}
                </div>
              </div>
            )}
          </GlassCard>

          {/* Breakdown Chart + Strong Habits */}
          <div className="grid gap-6 lg:grid-cols-3">
            <GlassCard className="p-6 lg:col-span-2 space-y-4">
              <div className="space-y-0.5">
                <h2 className="text-lg font-semibold text-[var(--cs-ink)]">{t.selfAssessment.byAreaTitle}</h2>
                <p className="text-xs text-[var(--cs-muted)]">
                  {t.selfAssessment.byAreaDesc}
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={evaluation.domainBreakdown.map((d) => ({
                      ...d,
                      domainLabel: t.selfAssessment.domains[d.domain] || d.domain,
                    }))}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tickFormatter={(v) => `${v}%`}
                      stroke="#777C76"
                      fontSize={11}
                    />
                    <YAxis
                      type="category"
                      dataKey="domainLabel"
                      width={136}
                      stroke="#5A5F59"
                      fontSize={11}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(119,124,118,0.12)' }}
                      contentStyle={{
                        backgroundColor: '#171A19',
                        border: '1px solid #2E3330',
                        borderRadius: '6px',
                        color: '#F4F0E8',
                        fontSize: '12px',
                      }}
                      formatter={(val: unknown) => [`${String(val)}%`, 'Score']}
                    />
                    <Bar dataKey="percent" radius={[0, 4, 4, 0]} barSize={20}>
                      {evaluation.domainBreakdown.map((entry) => (
                        <Cell
                          key={entry.domain}
                          fill={
                            entry.percent >= 80
                              ? '#6F9669'
                              : entry.percent >= 50
                              ? '#B58A62'
                              : '#8B332E'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-6 space-y-4">
              <div className="space-y-0.5">
                <h2 className="text-lg font-semibold text-[var(--cs-ink)]">{t.selfAssessment.strongHabits}</h2>
                <p className="text-xs text-[var(--cs-muted)]">
                  {evaluation.strongHabits.length} / {evaluation.total}
                </p>
              </div>

              {evaluation.strongHabits.length === 0 ? (
                <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                  {t.selfAssessment.weakSectionDesc}
                </p>
              ) : (
                <ul className="space-y-2.5 text-xs text-[var(--cs-ink)]">
                  {evaluation.strongHabits.map((habit) => {
                    const loc = getLocalizedQuestion(habit);
                    return (
                    <li key={habit.id} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{loc.question}</span>
                    </li>
                    );
                  })}
                </ul>
              )}
            </GlassCard>
          </div>

          {/* Weak Security Practices & Personalized Recommendations */}
          <section aria-labelledby="weak-practices-heading" className="space-y-4">
            <div className="space-y-1">
              <h2 id="weak-practices-heading" className="text-xl font-semibold text-[var(--cs-ink)]">
                {evaluation.weakHabits.length > 0
                  ? t.selfAssessment.weakSectionTitle
                  : t.selfAssessment.allGoodTitle}
              </h2>
              <p className="text-xs text-[var(--cs-muted)]">
                {evaluation.weakHabits.length > 0
                  ? t.selfAssessment.weakSectionDesc
                  : t.selfAssessment.allGoodDesc}
              </p>
            </div>

            {evaluation.weakHabits.length === 0 ? (
              <GlassCard className="border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[var(--cs-sage-deep)]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-[var(--cs-ink)]">
                    {t.selfAssessment.allGoodTitle}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
                  {t.selfAssessment.allGoodDesc}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('quiz')}
                    className="rounded-xl bg-[var(--cs-sage-soft)] border border-[var(--cs-sage-deep)]/40 px-4 py-2 text-xs font-semibold text-[var(--cs-sage-deep)] hover:bg-[var(--cs-sage-soft)] whitespace-nowrap shrink-0"
                  >
                    {t.selfAssessment.tryQuizBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('phishing')}
                    className="rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-semibold text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                  >
                    {t.home.phishingCta}
                  </button>
                </div>
              </GlassCard>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {evaluation.weakHabits.map((item, idx) => {
                  const loc = getLocalizedQuestion(item);
                  return (
                  <GlassCard key={item.id} className="p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
                        <span className="font-mono tabular-nums text-[var(--cs-muted-subtle)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            item.priority === 'high' ? 'text-[var(--cs-danger)]' : 'text-[var(--cs-bronze-deep)]'
                          }`}
                        >
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.priority === 'high'
                            ? t.selfAssessment.highPriority
                            : t.selfAssessment.recommended}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{loc.domainLabel}</span>
                      </div>

                      <h3 className="text-base font-semibold leading-snug text-[var(--cs-ink)]">
                        {loc.question}
                      </h3>

                      <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                        <span className="font-medium text-[var(--cs-muted)]">{t.selfAssessment.whyItMatters}</span>{' '}
                        {loc.whyItMatters}
                      </p>

                      <p className="text-xs leading-relaxed text-[var(--cs-bronze-deep)]">
                        <span className="font-medium text-[var(--cs-bronze-deep)]">{t.selfAssessment.nextStep}</span>{' '}
                        {loc.recommendation}
                      </p>
                    </div>

                    <div className="pt-1 border-t border-[var(--cs-border)]">
                      <button
                        type="button"
                        onClick={() => onNavigate(item.relatedRoute)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
                      >
                        <span>{item.relatedLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </GlassCard>
                  );
                })}
              </div>
            )}
          </section>

          {/* Official Reporting Reminder */}
          <GlassCard className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[var(--cs-ink)]">
                {t.selfAssessment.emergencyPrompt}
              </p>
              <p className="text-xs text-[var(--cs-muted)]">
                {t.selfAssessment.emergencyDetail}
              </p>
            </div>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-semibold text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </GlassCard>

          {renderSavedHistory()}
        </div>
      )}
    </div>
  );
}
