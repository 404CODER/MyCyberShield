import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  Lock,
  LogIn,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  BADGE_DEFINITIONS,
  DEMO_LEADERBOARD,
  QUIZ_BADGE_IDS,
  QUIZ_CATEGORY_META,
  QUIZ_QUESTIONS,
} from '../data/cybershieldData';
import type {
  LeaderboardEntry,
  QuizCategory,
  QuizQuestion,
  QuizResultRecord,
  QuizTrack,
  RouteId,
  UserProfileData,
} from '../types/cybershield';
import {
  buildQuizSession,
  computeLevelFromXp,
  computeQuizScore,
  computeUnlockedBadgeIds,
  getPersonalizedQuizRecommendations,
} from '../utils/security';
import { GlassCard, ProgressBar, SectionHeader } from '../components/CyberUI';
import { QUIZ_QUESTION_TRANSLATIONS } from '../data/quizTranslations';
import { ReadAloudButton, useAccessibility } from '../context/AccessibilityContext';
import { CyberAttackSimulator } from '../components/simulator/CyberAttackSimulator';
import { IncidentResponseTraining } from '../components/training/IncidentResponseTraining';

interface QuizPageProps {
  profile: UserProfileData;
  quizHistory: QuizResultRecord[];
  isSignedIn: boolean;
  onSignIn: () => Promise<void>;
  onSaveQuizResult: (
    payload: Omit<QuizResultRecord, 'id' | 'ownerUid' | 'createdAt'>
  ) => Promise<void>;
  onNavigate: (route: RouteId) => void;
}

type QuizMode = 'practice' | 'timed';

const QUESTIONS_PER_QUIZ = 10;
const TIMER_OPTIONS = [15, 30, 45] as const;

const ACCENT_RING: Record<'cyan' | 'purple' | 'blue' | 'emerald', string> = {
  cyan: 'text-[var(--cs-bronze-deep)]',
  purple: 'text-[var(--cs-bronze-deep)]',
  blue: 'text-[var(--cs-bronze-deep)]',
  emerald: 'text-[var(--cs-sage-deep)]',
};

const ACCENT_SELECTED: Record<'cyan' | 'purple' | 'blue' | 'emerald', string> = {
  cyan: 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]',
  purple: 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]',
  blue: 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]',
  emerald: 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]',
};

function getCategoryShortTitle(category: QuizCategory): string {
  return QUIZ_CATEGORY_META.find((m) => m.id === category)?.shortTitle || category;
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function AnimatedScoreCircle({
  percent,
  grade,
}: {
  percent: number;
  grade: string;
}) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (Math.max(0, Math.min(100, percent)) / 100) * circumference;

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
    const raf = requestAnimationFrame(() => {
      setOffset(targetOffset);
    });
    return () => cancelAnimationFrame(raf);
  }, [circumference, targetOffset]);

  const strokeColor =
    percent >= 90
      ? '#345631'
      : percent >= 70
      ? '#6F9669'
      : percent >= 50
      ? '#B58A62'
      : '#8B332E';

  return (
    <div className="relative flex h-44 w-44 shrink-0 items-center justify-center">
      <svg
        className="h-44 w-44 -rotate-90"
        viewBox="0 0 160 160"
        role="img"
        aria-label={`Quiz score ${percent}% — ${grade}`}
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
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-4xl font-semibold tabular-nums text-[var(--cs-ink)]">
          {percent}%
        </span>
        <span className="mt-1 text-xs font-medium text-[var(--cs-muted)]">{grade}</span>
      </div>
    </div>
  );
}

export function QuizPage({
  profile,
  quizHistory,
  isSignedIn,
  onSignIn,
  onSaveQuizResult,
  onNavigate,
}: QuizPageProps) {
  const { language, t, stopSpeaking } = useAccessibility();
  const [hubView, setHubView] = useState<'quiz' | 'simulator' | 'response'>('quiz');
  const [selectedTrack, setSelectedTrack] = useState<QuizTrack>('all');
  const [mode, setMode] = useState<QuizMode>('practice');
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(30);

  const getLocalizedQuizItem = useCallback(
    (q: QuizQuestion) => {
      const tr = QUIZ_QUESTION_TRANSLATIONS[language]?.[q.id];
      return {
        question: tr?.question || q.question,
        options: tr?.options || q.options,
        explanation: tr?.explanation || q.explanation,
      };
    },
    [language]
  );

  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pendingOption, setPendingOption] = useState<number | null>(null);
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, number>>({});
  const [timedOutIds, setTimedOutIds] = useState<Record<string, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [startedAt, setStartedAt] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [phase, setPhase] = useState<'hub' | 'active' | 'results'>('hub');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect'>('all');
  const [newlyUnlockedIds, setNewlyUnlockedIds] = useState<string[]>([]);
  const [savedNotice, setSavedNotice] = useState<'cloud' | 'local' | null>(null);

  const advancingRef = useRef(false);
  const answersRef = useRef<Record<string, number>>({});
  const timedOutRef = useRef<Record<string, boolean>>({});
  const preQuizBadgesRef = useRef<Set<string>>(new Set());

  const currentQuestion = sessionQuestions[activeIndex];
  const currentSubmitted = currentQuestion
    ? Object.prototype.hasOwnProperty.call(submittedAnswers, currentQuestion.id)
    : false;
  const currentTimedOut = currentQuestion ? Boolean(timedOutIds[currentQuestion.id]) : false;

  const unlockedBadgeIds = useMemo(() => {
    const computed = computeUnlockedBadgeIds(profile, quizHistory);
    return new Set([...(profile.earnedBadges || []), ...computed]);
  }, [profile, quizHistory]);

  const quizBadges = useMemo(
    () =>
      QUIZ_BADGE_IDS.map((id) => BADGE_DEFINITIONS.find((b) => b.id === id)).filter(
        (b): b is NonNullable<typeof b> => Boolean(b)
      ),
    []
  );

  const leaderboardRows = useMemo<LeaderboardEntry[]>(() => {
    const levelInfo = computeLevelFromXp(profile.xp);
    const userRow: LeaderboardEntry = {
      id: 'current-user',
      name: `${profile.displayName || 'You'} (You)`,
      levelTitle: levelInfo.title,
      xp: profile.xp,
      quizzesCompleted: profile.quizzesTaken,
      streakDays: profile.streakDays,
      bestPercent: profile.bestQuizPercent,
      isDemo: false,
      isCurrentUser: true,
    };
    return [...DEMO_LEADERBOARD, userRow].sort(
      (a, b) => b.xp - a.xp || b.bestPercent - a.bestPercent
    );
  }, [profile]);

  const finishQuiz = useCallback(
    async (
      questions: QuizQuestion[],
      finalAnswers: Record<string, number>,
      startTime: number,
      track: QuizTrack
    ) => {
      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      setElapsedSeconds(durationSeconds);
      const correctCount = questions.reduce(
        (acc, q) => acc + (finalAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      const difficultyBonus = mode === 'timed' ? 20 : 0;
      const summary = computeQuizScore(correctCount, questions.length, difficultyBonus);

      const simulatedProfile: UserProfileData = {
        ...profile,
        xp: profile.xp + summary.xpEarned,
        quizzesTaken: profile.quizzesTaken + 1,
        bestQuizPercent: Math.max(profile.bestQuizPercent, summary.percent),
      };
      const simulatedHistory: Pick<QuizResultRecord, 'category' | 'percent'>[] = [
        { category: track, percent: summary.percent },
        ...quizHistory,
      ];
      const nextBadges = new Set(computeUnlockedBadgeIds(simulatedProfile, simulatedHistory));
      const freshlyEarned = QUIZ_BADGE_IDS.filter(
        (id) => nextBadges.has(id) && !preQuizBadgesRef.current.has(id)
      );
      setNewlyUnlockedIds(freshlyEarned);
      setReviewFilter('all');
      setPhase('results');
      setSavedNotice(isSignedIn ? 'cloud' : 'local');

      await onSaveQuizResult({
        category: track,
        score: correctCount,
        total: questions.length,
        percent: summary.percent,
        xpEarned: summary.xpEarned,
        durationSeconds,
      });
    },
    [isSignedIn, mode, onSaveQuizResult, profile, quizHistory]
  );

  const startQuiz = useCallback(
    (track: QuizTrack) => {
      const questions = buildQuizSession(track, QUIZ_QUESTIONS, QUESTIONS_PER_QUIZ);
      preQuizBadgesRef.current = new Set(unlockedBadgeIds);
      answersRef.current = {};
      timedOutRef.current = {};
      advancingRef.current = false;

      setSelectedTrack(track);
      setSessionQuestions(questions);
      setActiveIndex(0);
      setPendingOption(null);
      setSubmittedAnswers({});
      setTimedOutIds({});
      setTimeLeft(secondsPerQuestion);
      setStartedAt(Date.now());
      setElapsedSeconds(0);
      setNewlyUnlockedIds([]);
      setSavedNotice(null);
      setPhase('active');
    },
    [secondsPerQuestion, unlockedBadgeIds]
  );

  const advanceOrFinish = useCallback(
    (nextAnswers: Record<string, number>) => {
      stopSpeaking();
      if (activeIndex < sessionQuestions.length - 1) {
        setActiveIndex((prev) => prev + 1);
        setPendingOption(null);
        setTimeLeft(secondsPerQuestion);
        advancingRef.current = false;
      } else {
        void finishQuiz(sessionQuestions, nextAnswers, startedAt, selectedTrack);
      }
    },
    [activeIndex, finishQuiz, secondsPerQuestion, selectedTrack, sessionQuestions, startedAt, stopSpeaking]
  );

  const handleSubmitAnswer = () => {
    if (!currentQuestion || pendingOption === null || currentSubmitted || currentTimedOut) return;
    const nextAnswers = { ...answersRef.current, [currentQuestion.id]: pendingOption };
    answersRef.current = nextAnswers;
    setSubmittedAnswers(nextAnswers);

    if (mode === 'timed' && !advancingRef.current) {
      advancingRef.current = true;
      advanceOrFinish(nextAnswers);
    }
  };

  const handleTimeout = useCallback(() => {
    if (!currentQuestion || advancingRef.current) return;
    advancingRef.current = true;

    if (pendingOption !== null) {
      const nextAnswers = { ...answersRef.current, [currentQuestion.id]: pendingOption };
      answersRef.current = nextAnswers;
      setSubmittedAnswers(nextAnswers);
      advanceOrFinish(nextAnswers);
      return;
    }

    const nextTimedOut = { ...timedOutRef.current, [currentQuestion.id]: true };
    timedOutRef.current = nextTimedOut;
    setTimedOutIds(nextTimedOut);
    advanceOrFinish(answersRef.current);
  }, [advanceOrFinish, currentQuestion, pendingOption]);

  // Countdown timer in Timed Exam Mode
  useEffect(() => {
    if (phase !== 'active' || mode !== 'timed' || !currentQuestion) return;
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }
    const timerId = window.setTimeout(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timerId);
  }, [phase, mode, currentQuestion, timeLeft, handleTimeout]);

  // Computed results summary
  const resultsSummary = useMemo(() => {
    const missedByCategory: Partial<Record<QuizCategory, number>> = {};
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    for (const q of sessionQuestions) {
      const answered = Object.prototype.hasOwnProperty.call(submittedAnswers, q.id);
      if (!answered) {
        unansweredCount += 1;
        missedByCategory[q.category] = (missedByCategory[q.category] || 0) + 1;
      } else if (submittedAnswers[q.id] === q.correctIndex) {
        correctCount += 1;
      } else {
        incorrectCount += 1;
        missedByCategory[q.category] = (missedByCategory[q.category] || 0) + 1;
      }
    }

    const summary = computeQuizScore(
      correctCount,
      sessionQuestions.length,
      mode === 'timed' ? 20 : 0
    );
    const recommendations = getPersonalizedQuizRecommendations(
      missedByCategory,
      summary.percent,
      selectedTrack
    );

    return {
      ...summary,
      correctCount,
      incorrectCount,
      unansweredCount,
      recommendations,
    };
  }, [mode, selectedTrack, sessionQuestions, submittedAnswers]);

  const activeTrackTitle =
    selectedTrack === 'all'
      ? t.quiz.mixedTrack
      : t.quiz.categories[selectedTrack]?.title ||
        QUIZ_CATEGORY_META.find((m) => m.id === selectedTrack)?.title ||
        t.quiz.heroTitle;

  const bestForCategory = (track: QuizTrack): number | null => {
    const matching = quizHistory.filter((r) => r.category === track);
    if (matching.length === 0) return null;
    return Math.max(...matching.map((r) => r.percent));
  };

  // --- VIEW: PRE-QUIZ HUB ---
  if (phase === 'hub') {
    const mixedBest = bestForCategory('all');

    return (
      <div className="space-y-8 pb-16">
        <SectionHeader
          kicker={t.quiz.heroKicker}
          title={t.quiz.heroTitle}
          description={t.quiz.heroDesc}
        />

        {/* Segmented Switcher: Safety Quiz | Cyber Attack Simulator | Response Training */}
        <div
          role="tablist"
          aria-label="Training mode"
          className="inline-flex flex-wrap gap-1 rounded-md border border-[var(--cs-border)] bg-[var(--cs-surface)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={hubView === 'quiz'}
            onClick={() => setHubView('quiz')}
            className={`cs-press rounded px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              hubView === 'quiz'
                ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
            }`}
          >
            Safety Quiz (6 Categories)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hubView === 'simulator'}
            onClick={() => setHubView('simulator')}
            className={`cs-press rounded px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              hubView === 'simulator'
                ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
            }`}
          >
            Practice &amp; Simulations (10 Scenarios)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hubView === 'response'}
            onClick={() => setHubView('response')}
            className={`cs-press rounded px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              hubView === 'response'
                ? 'bg-[var(--cs-ink)] text-[var(--cs-bg)]'
                : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
            }`}
          >
            Response Training (10 Scenarios)
          </button>
        </div>

        {hubView === 'simulator' ? (
          <CyberAttackSimulator />
        ) : hubView === 'response' ? (
          <IncidentResponseTraining />
        ) : (
        <>

        {/* Compact Progress & Streak Strip */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <GlassCard className="p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-[var(--cs-muted)]">Learning Streak</p>
              <p className="font-mono text-xl font-semibold tabular-nums text-[var(--cs-ink)]">
                {profile.streakDays} {profile.streakDays === 1 ? 'Day' : 'Days'}
              </p>
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-[var(--cs-muted)]">Completed Quizzes</p>
              <p className="font-mono text-xl font-semibold tabular-nums text-[var(--cs-ink)]">
                {profile.quizzesTaken}
              </p>
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-[var(--cs-muted)]">Best Quiz Score</p>
              <p className="font-mono text-xl font-semibold tabular-nums text-[var(--cs-ink)]">
                {profile.bestQuizPercent}%
              </p>
            </div>
          </GlassCard>

          <GlassCard className="p-4 flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-[var(--cs-muted)]">Total XP</p>
              <p className="font-mono text-xl font-semibold tabular-nums text-[var(--cs-ink)]">
                {profile.xp.toLocaleString()}
              </p>
            </div>
          </GlassCard>
        </div>

        {/* Category Selector */}
        <GlassCard className="space-y-6 p-6 sm:p-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[var(--cs-ink)]">Choose a Quiz Category</h3>
              <p className="text-sm text-[var(--cs-muted)]">
                Every quiz delivers {QUESTIONS_PER_QUIZ} multiple-choice questions, one at a time.
              </p>
            </div>
            <span className="font-mono text-xs text-[var(--cs-bronze-deep)]">
              {QUIZ_QUESTIONS.length} questions in bank
            </span>
          </div>

          <div className="space-y-3">
            {/* Mixed Challenge Card */}
            <button
              type="button"
              onClick={() => setSelectedTrack('all')}
              className={`flex w-full flex-col gap-1.5 rounded-lg border p-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                selectedTrack === 'all'
                  ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-surface)] hover:border-[var(--cs-border-strong)]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[var(--cs-ink)]">{t.quiz.mixedTrack}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--cs-muted)]">
                  Balanced questions pulled from all six cybersecurity awareness categories.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {mixedBest !== null && (
                  <span className="font-mono text-[11px] text-[var(--cs-sage-deep)]">
                    Best: {mixedBest}%
                  </span>
                )}
                <span className="font-mono text-[11px] text-[var(--cs-bronze-deep)]">10 Qs</span>
              </div>
            </button>

            {/* 6 Category Cards — balanced 3x2 grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {QUIZ_CATEGORY_META.map((cat) => {
                const selected = selectedTrack === cat.id;
                const best = bestForCategory(cat.id);
                const catTr = t.quiz.categories[cat.id];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedTrack(cat.id)}
                    className={`rounded-lg border p-3.5 text-left transition-colors ${
                      selected
                        ? ACCENT_SELECTED[cat.accent]
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)] hover:border-[var(--cs-border-strong)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--cs-ink)]">{catTr?.title || cat.title}</p>
                      <span className={`font-mono text-[11px] shrink-0 ${ACCENT_RING[cat.accent]}`}>
                        10 Qs
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--cs-muted)]">
                      {catTr?.description || cat.description}
                    </p>
                    {best !== null && (
                      <p className="mt-2 font-mono text-[11px] text-[var(--cs-sage-deep)]">
                        Best: {best}%
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Toggle & Optional Countdown Timer */}
          <div className="grid gap-4 border-t border-[var(--cs-border)] pt-5 lg:grid-cols-2 lg:items-center">
            <div className="space-y-2.5">
              <p className="text-xs font-medium tracking-wide text-[var(--cs-muted)]">Quiz Mode</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMode('practice')}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'practice'
                      ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {t.quiz.practiceMode}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('timed')}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'timed'
                      ? 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
                  }`}
                >
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  {t.quiz.timedMode}
                </button>
              </div>
              <p className="text-xs text-[var(--cs-muted)]">
                {mode === 'practice'
                  ? 'Immediate explanation after submitting each answer. Take as much time as you need.'
                  : 'Optional countdown timer per question (+20 bonus XP). Explanations appear after completion.'}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              {mode === 'timed' && (
                <div className="flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-1">
                  <span className="px-2 text-xs text-[var(--cs-muted)] whitespace-nowrap shrink-0">
                    Per Q:
                  </span>
                  {TIMER_OPTIONS.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSecondsPerQuestion(sec)}
                      className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        secondsPerQuestion === sec
                          ? 'bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] border border-[var(--cs-bronze)]/55'
                          : 'text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => startQuiz(selectedTrack)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-6 py-3 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {t.quiz.startQuiz}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!isSignedIn && (
            <div className="flex flex-col gap-3 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[var(--cs-muted)]">
                Playing as Guest — quiz scores save on this device. Sign in with Google to save quiz history, streak, and badges to your account.
              </p>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign In to Sync
              </button>
            </div>
          )}
        </GlassCard>

        {/* Achievement Badges & Demonstration Leaderboard */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Achievement Badges */}
          <GlassCard className="space-y-4 p-6 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">Achievement Badges</h3>
              </div>
              <span className="font-mono text-xs text-[var(--cs-muted)]">
                {quizBadges.filter((b) => unlockedBadgeIds.has(b.id)).length}/{quizBadges.length} unlocked
              </span>
            </div>

            <div className="space-y-2.5">
              {quizBadges.map((badge) => {
                const unlocked = unlockedBadgeIds.has(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                      unlocked
                        ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                        : 'border-[var(--cs-border)] bg-[var(--cs-surface)]'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        unlocked
                          ? 'bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                          : 'bg-[var(--cs-surface-hover)] text-[var(--cs-muted-subtle)]'
                      }`}
                    >
                      {unlocked ? (
                        <Shield className="h-4.5 w-4.5" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm font-semibold ${unlocked ? 'text-[var(--cs-ink)]' : 'text-[var(--cs-muted)]'}`}>
                          {badge.title}
                        </p>
                        <span
                          className={`font-mono text-[11px] shrink-0 ${
                            unlocked ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted-subtle)]'
                          }`}
                        >
                          {unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--cs-muted)]">{badge.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Demonstration Leaderboard */}
          <GlassCard className="space-y-4 p-6 lg:col-span-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-[var(--cs-ink)]">Community Leaderboard</h3>
                </div>
                <span className="font-mono text-[11px] text-[var(--cs-bronze-deep)]">Demo Data</span>
              </div>
              <p className="text-xs text-[var(--cs-muted)]">
                Sample entries labeled &ldquo;(Demo)&rdquo; are fictional demonstration data shown alongside your live progress.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--cs-border)] text-[var(--cs-muted)]">
                    <th className="pb-2 pr-2 font-medium">#</th>
                    <th className="pb-2 pr-2 font-medium">Learner</th>
                    <th className="pb-2 pr-2 font-medium text-right">Quizzes</th>
                    <th className="pb-2 pr-2 font-medium text-right">Best</th>
                    <th className="pb-2 font-medium text-right">XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cs-border)]">
                  {leaderboardRows.map((entry, idx) => (
                    <tr
                      key={entry.id}
                      className={
                        entry.isCurrentUser ? 'bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]' : 'text-[var(--cs-muted)]'
                      }
                    >
                      <td className="py-2.5 pl-1 pr-2 font-mono tabular-nums text-[var(--cs-muted)]">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-2">
                        <p className={`font-medium ${entry.isCurrentUser ? 'text-[var(--cs-bronze-deep)]' : 'text-[var(--cs-ink)]'}`}>
                          {entry.name}
                        </p>
                        <p className="text-[11px] text-[var(--cs-muted)]">
                          {entry.levelTitle} · {entry.streakDays}d streak
                        </p>
                      </td>
                      <td className="py-2.5 pr-2 text-right font-mono tabular-nums">
                        {entry.quizzesCompleted}
                      </td>
                      <td className="py-2.5 pr-2 text-right font-mono tabular-nums">
                        {entry.bestPercent}%
                      </td>
                      <td className="py-2.5 pr-1 text-right font-mono font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                        {entry.xp.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
        </>
        )}
      </div>
    );
  }

  // --- VIEW: ACTIVE QUIZ (ONE QUESTION AT A TIME) ---
  if (phase === 'active' && currentQuestion) {
    const timerPct = Math.max(0, Math.min(100, Math.round((timeLeft / secondsPerQuestion) * 100)));
    const timerUrgent = timeLeft <= 5;
    const chosenIndex = submittedAnswers[currentQuestion.id];
    const isCorrect = currentSubmitted && chosenIndex === currentQuestion.correctIndex;
    const localized = getLocalizedQuizItem(currentQuestion);
    const catShort =
      t.quiz.categories[currentQuestion.category]?.shortTitle ||
      getCategoryShortTitle(currentQuestion.category);

    return (
      <div className="mx-auto max-w-3xl space-y-6 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">
              {activeTrackTitle} · {mode === 'timed' ? t.quiz.timedMode : t.quiz.practiceMode}
            </p>
            <h2 className="mt-0.5 text-xl font-semibold text-[var(--cs-ink)]">
              {t.selfAssessment.questionOf} {activeIndex + 1} / {sessionQuestions.length}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => { stopSpeaking(); setPhase('hub'); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-1.5 text-xs font-medium text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t.common.back}
          </button>
        </div>

        <ProgressBar
          value={activeIndex + (currentSubmitted && mode === 'practice' ? 1 : 0)}
          max={sessionQuestions.length}
          label={`${activeIndex + 1}/${sessionQuestions.length}`}
          tone="cyan"
        />

        {mode === 'timed' && (
          <div className="space-y-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--cs-ink)]">
                <Clock
                  className={`h-3.5 w-3.5 ${timerUrgent ? 'text-[var(--cs-danger)]' : 'text-[var(--cs-bronze-deep)]'}`}
                  aria-hidden="true"
                />
                Time Remaining
              </span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  timerUrgent ? 'text-[var(--cs-danger)]' : 'text-[var(--cs-bronze-deep)]'
                }`}
              >
                {timeLeft}s
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cs-surface-hover)]">
              <div
                className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${
                  timerUrgent ? 'bg-[var(--cs-danger)]' : 'bg-[var(--cs-bronze)]'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>
        )}

        <GlassCard className="space-y-6 p-6 sm:p-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--cs-muted)]">
                {catShort} · {currentQuestion.difficulty}
              </p>
              <ReadAloudButton
                speechKey={`quiz-q-${currentQuestion.id}`}
                text={`${localized.question}. ${localized.options.map((o, i) => `${String.fromCharCode(65 + i)}: ${o}`).join('. ')}`}
              />
            </div>
            <h3 className="text-lg font-semibold leading-snug text-[var(--cs-ink)] sm:text-xl">
              {localized.question}
            </h3>
          </div>

          <div className="space-y-2.5">
            {localized.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = pendingOption === idx;
              const isRevealCorrect =
                mode === 'practice' && currentSubmitted && idx === currentQuestion.correctIndex;
              const isRevealWrong =
                mode === 'practice' &&
                currentSubmitted &&
                chosenIndex === idx &&
                idx !== currentQuestion.correctIndex;

              let rowClass =
                'border-[var(--cs-border)] bg-[var(--cs-surface)] text-[var(--cs-ink)] hover:border-[var(--cs-bronze)] hover:bg-[var(--cs-surface)]';
              if (isRevealCorrect) {
                rowClass = 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]';
              } else if (isRevealWrong) {
                rowClass = 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] text-[var(--cs-danger)]';
              } else if (isSelected && !currentSubmitted) {
                rowClass = 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-ink)]';
              }

              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={currentSubmitted && mode === 'practice'}
                  onClick={() => setPendingOption(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors disabled:cursor-default ${rowClass}`}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-semibold">
                    {letter}
                  </span>
                  <span className="flex-1 leading-relaxed">{opt}</span>
                  {isRevealCorrect && (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                  )}
                  {isRevealWrong && (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {mode === 'practice' && currentSubmitted && (
            <div
              aria-live="polite"
              className={`rounded-xl border p-4 text-sm leading-relaxed ${
                isCorrect
                  ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                  : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
              }`}
            >
              <p className="font-semibold">
                {isCorrect ? 'Correct answer.' : 'Not quite right — review the reason:'}
              </p>
              <p className="mt-1 text-[var(--cs-ink)]">{localized.explanation}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cs-border)] pt-4">
            <p className="text-xs text-[var(--cs-muted)]">
              {pendingOption === null && !currentSubmitted
                ? t.quiz.submitAnswer
                : mode === 'practice' && !currentSubmitted
                ? t.quiz.submitAnswer
                : mode === 'practice'
                ? 'Explanation shown above.'
                : 'Submitting records your choice and moves forward.'}
            </p>

            {mode === 'practice' && currentSubmitted ? (
              <button
                type="button"
                onClick={() => advanceOrFinish(answersRef.current)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                {activeIndex < sessionQuestions.length - 1
                  ? t.quiz.nextQuestion
                  : t.quiz.seeResults}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={pendingOption === null}
                onClick={handleSubmitAnswer}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                {t.quiz.submitAnswer}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </GlassCard>
      </div>
    );
  }

  // --- VIEW: RESULTS SCREEN ---
  const filteredReview =
    reviewFilter === 'incorrect'
      ? sessionQuestions.filter((q) => submittedAnswers[q.id] !== q.correctIndex)
      : sessionQuestions;

  return (
    <div className="space-y-8 pb-16">
      <GlassCard className="p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <AnimatedScoreCircle percent={resultsSummary.percent} grade={resultsSummary.grade} />

            <div className="space-y-3 text-center sm:text-left">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--cs-bronze-deep)]">
                  {activeTrackTitle} · {mode === 'timed' ? 'Timed Exam' : 'Practice Mode'}
                </p>
                <h2 className="text-2xl font-semibold text-[var(--cs-ink)] sm:text-3xl">
                  Quiz Complete — {resultsSummary.grade}
                </h2>
                <p className="text-sm text-[var(--cs-muted)]">
                  You scored {resultsSummary.correctCount} out of {sessionQuestions.length} in{' '}
                  {formatDuration(elapsedSeconds)}.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-4 pt-1 sm:justify-start">
                <div>
                  <p className="text-[11px] text-[var(--cs-muted)]">Correct</p>
                  <p className="font-mono text-lg font-semibold tabular-nums text-[var(--cs-sage-deep)]">
                    {resultsSummary.correctCount}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--cs-muted)]">Incorrect</p>
                  <p className="font-mono text-lg font-semibold tabular-nums text-[var(--cs-danger)]">
                    {resultsSummary.incorrectCount}
                  </p>
                </div>
                {resultsSummary.unansweredCount > 0 && (
                  <div>
                    <p className="text-[11px] text-[var(--cs-muted)]">Unanswered</p>
                    <p className="font-mono text-lg font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                      {resultsSummary.unansweredCount}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-[11px] text-[var(--cs-muted)]">XP Earned</p>
                  <p className="font-mono text-lg font-semibold tabular-nums text-[var(--cs-bronze-deep)]">
                    +{resultsSummary.xpEarned}
                  </p>
                </div>
              </div>

              {savedNotice && (
                <p className="text-xs text-[var(--cs-muted)]">
                  {savedNotice === 'cloud'
                    ? 'Saved to your signed-in account progress and quiz history.'
                    : 'Saved locally on this device. Sign in with Google to sync across devices.'}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 md:flex-col md:items-stretch">
            <button
              type="button"
              onClick={() => startQuiz(selectedTrack)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t.quiz.retakeQuiz}
            </button>
            <button
              type="button"
              onClick={() => setPhase('hub')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-5 py-2.5 text-sm font-medium text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              Choose Another Category
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Newly Unlocked Badges Callout */}
      {newlyUnlockedIds.length > 0 && (
        <GlassCard className="border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-semibold text-[var(--cs-sage-deep)]">
                New Achievement {newlyUnlockedIds.length === 1 ? 'Badge' : 'Badges'} Unlocked
              </p>
              <p className="text-xs text-[var(--cs-ink)]">
                {newlyUnlockedIds
                  .map((id) => BADGE_DEFINITIONS.find((b) => b.id === id)?.title || id)
                  .join(' · ')}
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Personalized Learning Recommendations */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-[var(--cs-ink)]">Personalized Learning Recommendations</h3>
          <p className="text-sm text-[var(--cs-muted)]">
            Suggested next steps based on the questions you answered or missed in this session.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {resultsSummary.recommendations.map((rec) => {
            const meta = QUIZ_CATEGORY_META.find((m) => m.id === rec.category);
            return (
              <GlassCard key={`${rec.category}-${rec.title}`} className="flex flex-col justify-between gap-4 p-5">
                <div className="space-y-2">
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      rec.priority === 'high'
                        ? 'text-[var(--cs-bronze-deep)]'
                        : rec.priority === 'medium'
                        ? 'text-[var(--cs-bronze-deep)]'
                        : 'text-[var(--cs-sage-deep)]'
                    }`}
                  >
                    {rec.priority === 'high'
                      ? 'High Priority Review'
                      : rec.priority === 'medium'
                      ? 'Recommended Review'
                      : 'Keep Momentum'}
                  </span>
                  <h4 className="text-sm font-semibold text-[var(--cs-ink)]">{rec.title}</h4>
                  <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{rec.tip}</p>
                </div>
                {meta && (
                  <button
                    type="button"
                    onClick={() => onNavigate(meta.recommendedRoute)}
                    className="inline-flex items-center justify-between gap-2 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2 text-xs font-medium text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-surface)]"
                  >
                    <span>{meta.recommendedLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </GlassCard>
            );
          })}
        </div>
      </div>

      {/* Full Question-by-Question Review */}
      <GlassCard className="space-y-5 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[var(--cs-ink)]">Full Answer Review & Explanations</h3>
            <p className="text-xs text-[var(--cs-muted)]">
              Every question from this session with your answer, the correct choice, and why it matters.
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] p-1">
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                reviewFilter === 'all'
                  ? 'bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)] border border-[var(--cs-bronze)]'
                  : 'text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
              }`}
            >
              All ({sessionQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('incorrect')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                reviewFilter === 'incorrect'
                  ? 'bg-[var(--cs-danger-soft)] text-[var(--cs-danger)] border border-[var(--cs-danger)]/45'
                  : 'text-[var(--cs-muted)] hover:bg-[var(--cs-surface)]'
              }`}
            >
              Missed ({resultsSummary.incorrectCount + resultsSummary.unansweredCount})
            </button>
          </div>
        </div>

        {filteredReview.length === 0 ? (
          <p className="rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4 text-sm text-[var(--cs-sage-deep)]">
            Perfect score — you did not miss a single question in this quiz.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredReview.map((q) => {
              const qNumber = sessionQuestions.findIndex((item) => item.id === q.id) + 1;
              const answered = Object.prototype.hasOwnProperty.call(submittedAnswers, q.id);
              const userChoiceIdx = submittedAnswers[q.id];
              const correct = answered && userChoiceIdx === q.correctIndex;
              const loc = getLocalizedQuizItem(q);

              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-2 ${
                    correct
                      ? 'border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)]'
                      : answered
                      ? 'border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)]'
                      : 'border-[var(--cs-bronze)]/55 bg-[var(--cs-bronze-soft)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[var(--cs-ink)]">
                      {qNumber}. {loc.question}
                    </p>
                    <span
                      className={`font-mono text-[11px] shrink-0 ${
                        correct
                          ? 'text-[var(--cs-sage-deep)]'
                          : answered
                          ? 'text-[var(--cs-danger)]'
                          : 'text-[var(--cs-bronze-deep)]'
                      }`}
                    >
                      {correct ? 'Correct' : answered ? 'Incorrect' : 'Timed Out'}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--cs-muted)]">
                    <span className="text-[var(--cs-muted)]">Your answer:</span>{' '}
                    {answered ? loc.options[userChoiceIdx] : 'No answer submitted'}
                  </p>
                  {!correct && (
                    <p className="text-xs text-[var(--cs-sage-deep)]">
                      <span className="text-[var(--cs-sage-deep)]">Correct answer:</span>{' '}
                      {loc.options[q.correctIndex]}
                    </p>
                  )}
                  <p className="pt-1 text-xs leading-relaxed text-[var(--cs-muted)]">
                    {loc.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
