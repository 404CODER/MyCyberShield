import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/cybershieldData';
import {
  CYBER_TIPS_OF_THE_DAY,
  LEARNING_HUB_ARTICLES,
  LEARNING_HUB_CATEGORIES,
  LEARNING_LEVELS,
  VIDEO_LEARNING_CARDS,
} from '../data/learningHubData';
import type {
  LearningArticle,
  LearningHubCategory,
  LearningLevel,
  RouteId,
  SqlArticleRecord,
} from '../types/cybershield';
import { isSafeHttpUrl } from '../utils/security';
import {
  GlassCard,
  ModuleHeroBanner,
  ProgressBar,
} from '../components/CyberUI';
import { ReadAloudButton, useAccessibility } from '../context/AccessibilityContext';

interface LearningHubPageProps {
  completedArticleIds: string[];
  onCompleteArticle: (articleId: string, xpEarned: number) => void;
  onNavigate?: (route: RouteId) => void;
  syncedBookmarkIds?: string[];
  onToggleBookmark?: (article: { id: string; title: string; category: string }, saved: boolean) => void;
}

const BOOKMARKS_KEY = 'cybershield_hub_bookmarks_v1';
const RECENT_KEY = 'cybershield_hub_recent_v1';

function readStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function getDayOfYearIndex(total: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const day = Math.floor(diff / 86400000);
  return Math.abs(day) % Math.max(1, total);
}

function ThumbnailImage({
  src,
  alt,
  className = '',
  iconOverlay,
}: {
  src: string;
  alt: string;
  className?: string;
  iconOverlay?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#171A19] ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-[#171A19]"
        >
          <ShieldCheck className="h-8 w-8 text-[#A9C9A3]" />
        </div>
      )}
      {iconOverlay}
    </div>
  );
}

export function LearningHubPage({
  completedArticleIds,
  onCompleteArticle,
  onNavigate,
  syncedBookmarkIds,
  onToggleBookmark,
}: LearningHubPageProps) {
  const { t, stopSpeaking } = useAccessibility();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | 'Saved' | LearningHubCategory>('All');
  const [level, setLevel] = useState<'All' | LearningLevel>('All');

  const [bookmarks, setBookmarks] = useState<string[]>(() => readStringArray(BOOKMARKS_KEY));
  const [recentIds, setRecentIds] = useState<string[]>(() => readStringArray(RECENT_KEY));
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState<number>(() =>
    getDayOfYearIndex(CYBER_TIPS_OF_THE_DAY.length)
  );
  const [dbArticles, setDbArticles] = useState<LearningArticle[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingArticles(true);
    fetch('/api/articles')
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { articles?: SqlArticleRecord[] };
        if (!active || !Array.isArray(data.articles)) return;
        const knownIds = new Set(LEARNING_HUB_ARTICLES.map((a) => a.id));
        const mappedExtras: LearningArticle[] = data.articles
          .filter((row) => row.slug && !knownIds.has(row.slug))
          .map((row) => {
            const validCategory = LEARNING_HUB_CATEGORIES.includes(
              row.category as LearningHubCategory
            )
              ? (row.category as LearningHubCategory)
              : 'Safe Internet Practices';
            const paragraphs = row.content
              .split(/\n\n+/)
              .map((p) => p.trim())
              .filter(Boolean);
            return {
              id: row.slug,
              title: row.title,
              category: validCategory,
              readMinutes: row.readingTime || 4,
              level: row.level || 'Beginner',
              thumbnail: row.thumbnail || ASSETS.learningHub,
              thumbnailAlt: row.thumbnailAlt || row.title,
              summary: row.summary || paragraphs[0] || row.title,
              sections: [
                {
                  heading: 'Guide Overview',
                  paragraphs: paragraphs.length > 0 ? paragraphs : [row.content],
                },
              ],
              practicalExample: {
                title: 'Stay Alert',
                scenario: row.summary || 'Verify urgent requests through official channels first.',
                lesson: 'Pause before tapping links, downloading files, or sharing sensitive codes.',
              },
              keyTakeaways: [
                'Verify unexpected messages through official apps or phone numbers.',
                'Never share OTPs, PINs, or passwords with anyone.',
              ],
              checklist: [
                'Confirm the sender or website independently before taking action.',
                'Report suspected cyber fraud promptly via 1930 or cybercrime.gov.in.',
              ],
            };
          });
        setDbArticles(mappedExtras);
      })
      .catch(() => {
        // Offline or unreachable: bundled guides remain available seamlessly
      })
      .finally(() => {
        if (active) setLoadingArticles(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allArticles = useMemo(
    () => [...dbArticles, ...LEARNING_HUB_ARTICLES],
    [dbArticles]
  );

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // Ignore storage errors
    }
  }, [recentIds]);

  const activeArticle = useMemo(
    () => allArticles.find((a) => a.id === activeArticleId) || null,
    [allArticles, activeArticleId]
  );

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticleId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  const openArticle = (articleId: string) => {
    setActiveArticleId(articleId);
    setRecentIds((prev) => [articleId, ...prev.filter((id) => id !== articleId)].slice(0, 4));
  };

  useEffect(() => {
    if (syncedBookmarkIds && syncedBookmarkIds.length > 0) {
      setBookmarks((prev) => Array.from(new Set([...syncedBookmarkIds, ...prev])));
    }
  }, [syncedBookmarkIds]);

  const toggleBookmark = (articleId: string) => {
    const currentlySaved = bookmarks.includes(articleId);
    const nextSaved = !currentlySaved;
    setBookmarks((prev) =>
      currentlySaved ? prev.filter((id) => id !== articleId) : [articleId, ...prev]
    );
    if (onToggleBookmark) {
      const article = allArticles.find((a) => a.id === articleId);
      if (article) {
        onToggleBookmark(
          { id: article.id, title: article.title, category: article.category },
          nextSaved
        );
      }
    }
  };

  const currentTip = CYBER_TIPS_OF_THE_DAY[tipIndex % CYBER_TIPS_OF_THE_DAY.length];

  const recentlyViewedArticles = useMemo(
    () =>
      recentIds
        .map((id) => allArticles.find((a) => a.id === id))
        .filter((a): a is LearningArticle => Boolean(a)),
    [allArticles, recentIds]
  );

  const recommendedArticles = useMemo(() => {
    const completedSet = new Set(completedArticleIds);
    const uncompleted = allArticles.filter((a) => !completedSet.has(a.id));
    const pool = uncompleted.length >= 3 ? uncompleted : allArticles;

    const picked: LearningArticle[] = [];
    const seenCategories = new Set<string>();

    const levelOrder: Record<LearningLevel, number> =
      completedArticleIds.length < 3
        ? { Beginner: 0, Intermediate: 1, Advanced: 2 }
        : completedArticleIds.length < 7
        ? { Intermediate: 0, Beginner: 1, Advanced: 2 }
        : { Advanced: 0, Intermediate: 1, Beginner: 2 };

    const sorted = [...pool].sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);

    for (const art of sorted) {
      if (picked.length >= 3) break;
      if (!seenCategories.has(art.category)) {
        seenCategories.add(art.category);
        picked.push(art);
      }
    }
    for (const art of sorted) {
      if (picked.length >= 3) break;
      if (!picked.some((p) => p.id === art.id)) picked.push(art);
    }
    return picked;
  }, [allArticles, completedArticleIds]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allArticles.filter((article) => {
      const catMatch =
        category === 'All' ||
        (category === 'Saved' ? bookmarks.includes(article.id) : article.category === category);
      const levelMatch = level === 'All' || article.level === level;
      const textMatch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.level.toLowerCase().includes(q) ||
        article.practicalExample.scenario.toLowerCase().includes(q) ||
        article.sections.some(
          (s) =>
            s.heading.toLowerCase().includes(q) ||
            s.paragraphs.some((p) => p.toLowerCase().includes(q))
        );
      return catMatch && levelMatch && textMatch;
    });
  }, [allArticles, search, category, level, bookmarks]);

  const hasActiveFilters = search.trim() !== '' || category !== 'All' || level !== 'All';

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Banner */}
      <ModuleHeroBanner
        imageSrc={ASSETS.learningHub}
        imageAlt="Minimalist editorial reading room representing the CyberShield Learning Centre"
        kicker={t.learningHub.heroKicker}
        title={t.learningHub.heroTitle}
        description={t.learningHub.heroDesc}
      >
        <div className="flex w-full flex-wrap items-end gap-6">
          <div className="min-w-[220px] max-w-xs flex-1">
            <ProgressBar
              value={completedArticleIds.length}
              max={allArticles.length}
              label={`Reading Progress (${completedArticleIds.length}/${allArticles.length} completed)`}
              tone="sage"
              onDark
            />
          </div>
          <div className="flex items-center gap-4 text-xs text-[#E9E6DD]/80">
            <span className="font-mono tabular-nums">{allArticles.length} articles</span>
            <span aria-hidden="true">&middot;</span>
            <span className="font-mono tabular-nums">{VIDEO_LEARNING_CARDS.length} video guides</span>
            <span aria-hidden="true">&middot;</span>
            <button
              type="button"
              onClick={() => setCategory('Saved')}
              className="font-mono tabular-nums text-[#A9C9A3] hover:underline whitespace-nowrap shrink-0"
            >
              {bookmarks.length} bookmarked
            </button>
          </div>
        </div>
      </ModuleHeroBanner>

      {/* Cyber Tip of the Day */}
      <section aria-labelledby="tip-of-day-heading">
        <div className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cs-muted)]">
                <Lightbulb className="h-4 w-4 shrink-0 text-[var(--cs-bronze-deep)]" aria-hidden="true" />
                <span className="cs-mono-label text-[var(--cs-bronze-deep)]">
                  {t.learningHub.tipOfDay}
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>{t.learningHub.categories[currentTip.category] || currentTip.category}</span>
              </div>
              <h2 id="tip-of-day-heading" className="font-display text-lg font-semibold text-[var(--cs-ink)] sm:text-xl">
                {currentTip.title}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--cs-muted)]">{currentTip.tip}</p>
              <p className="text-xs font-medium text-[var(--cs-sage-deep)]">
                {currentTip.actionStep}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <ReadAloudButton
                speechKey={`hub-tip-${currentTip.id}`}
                text={`${currentTip.title}. ${currentTip.tip} ${currentTip.actionStep}`}
              />
              <button
                type="button"
                aria-label="Previous tip"
                onClick={() =>
                  setTipIndex(
                    (prev) => (prev - 1 + CYBER_TIPS_OF_THE_DAY.length) % CYBER_TIPS_OF_THE_DAY.length
                  )
                }
                className="cs-btn-secondary h-9 w-9 p-0"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="px-1 font-mono text-xs tabular-nums text-[var(--cs-muted)]">
                {tipIndex + 1}/{CYBER_TIPS_OF_THE_DAY.length}
              </span>
              <button
                type="button"
                aria-label="Next tip"
                onClick={() => setTipIndex((prev) => (prev + 1) % CYBER_TIPS_OF_THE_DAY.length)}
                className="cs-btn-secondary h-9 w-9 p-0"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Viewed */}
      {recentlyViewedArticles.length > 0 && (
        <section aria-labelledby="recently-viewed-heading" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 id="recently-viewed-heading" className="font-display text-base font-semibold text-[var(--cs-ink)]">
              Recently Viewed
            </h2>
            <button
              type="button"
              onClick={() => setRecentIds([])}
              className="text-xs text-[var(--cs-muted)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
            >
              Clear history
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewedArticles.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => openArticle(art.id)}
                className="group flex items-center gap-3 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-2.5 text-left transition-colors hover:border-[var(--cs-border-strong)]"
              >
                <ThumbnailImage
                  src={art.thumbnail}
                  alt={art.thumbnailAlt}
                  className="h-14 w-16 shrink-0 rounded-md"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-xs font-semibold text-[var(--cs-ink)]">{art.title}</p>
                  <p className="font-mono text-[10px] text-[var(--cs-muted-subtle)]">
                    {art.readMinutes} min &middot; {art.level}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recommended Learning Content */}
      <section aria-labelledby="recommended-heading" className="space-y-4">
        <div className="space-y-1">
          <h2 id="recommended-heading" className="font-display text-xl font-semibold text-[var(--cs-ink)]">
            Recommended For You
          </h2>
          <p className="text-xs text-[var(--cs-muted)]">
            Suggested next reads based on your progress across topics and learning levels.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {recommendedArticles.map((article) => {
            const done = completedArticleIds.includes(article.id);
            const bookmarked = bookmarks.includes(article.id);
            return (
              <GlassCard
                key={article.id}
                hover
                className="group flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => openArticle(article.id)}
                  className="flex flex-1 flex-col text-left"
                >
                  <ThumbnailImage
                    src={article.thumbnail}
                    alt={article.thumbnailAlt}
                    className="aspect-[16/9] w-full"
                  />
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--cs-muted-subtle)]">
                      <span className="cs-mono-label text-[var(--cs-bronze-deep)]">
                        {article.category}
                      </span>
                      <span aria-hidden="true">&middot;</span>
                      <span>{article.level}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono">{article.readMinutes} min</span>
                    </div>
                    <h3 className="font-display text-base font-semibold leading-snug text-[var(--cs-ink)] group-hover:text-[var(--cs-bronze-deep)] transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)] line-clamp-2">
                      {article.summary}
                    </p>
                  </div>
                </button>
                <div className="flex items-center justify-between border-t border-[var(--cs-border)] px-5 py-3 text-xs">
                  <button
                    type="button"
                    onClick={() => openArticle(article.id)}
                    className="font-medium text-[var(--cs-ink)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
                  >
                    {done ? 'Review Guide' : 'Read Guide'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={bookmarked}
                    aria-label={bookmarked ? `Remove bookmark for ${article.title}` : `Bookmark ${article.title}`}
                    onClick={() => toggleBookmark(article.id)}
                    className={`inline-flex items-center gap-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                      bookmarked
                        ? 'text-[var(--cs-bronze-deep)]'
                        : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${bookmarked ? 'fill-[var(--cs-bronze)]' : ''}`}
                      aria-hidden="true"
                    />
                    {bookmarked ? 'Saved' : 'Save'}
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Search, Category & Level Filters */}
      <section aria-labelledby="library-heading" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 id="library-heading" className="font-display text-xl font-semibold text-[var(--cs-ink)]">
              All Articles &amp; Guides
            </h2>
            <p className="text-xs text-[var(--cs-muted)]">
              Showing {filteredArticles.length} of {allArticles.length} guides across all 8 cybersecurity categories.
              {loadingArticles ? ' Checking for updates...' : ''}
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-bronze-deep)] hover:underline whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filters
            </button>
          )}
        </div>

        <div className="space-y-4 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted-subtle)]"
                aria-hidden="true"
              />
              <label htmlFor="hub-search" className="sr-only">
                Search articles
              </label>
              <input
                id="hub-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.learningHub.searchPlaceholder}
                className="cs-input w-full py-2.5 pl-10 pr-4 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Learning level filter">
              <span className="pr-1 cs-mono-label text-[var(--cs-muted-subtle)]">Level:</span>
              {(['All', ...LEARNING_LEVELS] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    level === lvl
                      ? 'border-[#171A19] bg-[#171A19] text-[#F4F0E8]'
                      : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
                  }`}
                >
                  {lvl === 'All' ? t.learningHub.allLevels : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-[var(--cs-border)] pt-4" role="group" aria-label="Category filter">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === 'All'
                  ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
              }`}
            >
              {t.learningHub.allCategories}
            </button>
            <button
              type="button"
              onClick={() => setCategory('Saved')}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === 'Saved'
                  ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                  : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
              }`}
            >
              <Bookmark className="h-3 w-3" aria-hidden="true" />
              {t.learningHub.savedLabel} ({bookmarks.length})
            </button>
            {LEARNING_HUB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                    : 'border-[var(--cs-border)] bg-[var(--cs-paper)] text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
                }`}
              >
                {t.learningHub.categories[cat] || cat}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] p-10 text-center space-y-3">
            <BookOpen className="mx-auto h-7 w-7 text-[var(--cs-muted-subtle)]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--cs-ink)]">No articles match your filters</p>
              <p className="text-xs text-[var(--cs-muted)]">
                {category === 'Saved' && bookmarks.length === 0
                  ? 'Bookmark any article with the Save button to find it quickly here.'
                  : 'Try clearing your search or choosing another category or level.'}
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="cs-btn-secondary px-4 py-2 text-xs whitespace-nowrap shrink-0"
            >
              Show All Articles
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => {
              const done = completedArticleIds.includes(article.id);
              const bookmarked = bookmarks.includes(article.id);
              return (
                <GlassCard
                  key={article.id}
                  hover
                  className="group flex flex-col overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => openArticle(article.id)}
                    className="flex flex-1 flex-col text-left"
                  >
                    <ThumbnailImage
                      src={article.thumbnail}
                      alt={article.thumbnailAlt}
                      className="aspect-[4/3] w-full"
                    />

                    <div className="flex flex-1 flex-col gap-2.5 p-5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--cs-muted-subtle)]">
                        <span className="cs-mono-label text-[var(--cs-bronze-deep)]">
                          {article.category}
                        </span>
                        <span aria-hidden="true">&middot;</span>
                        <span>{article.level}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {article.readMinutes} min
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold leading-snug text-[var(--cs-ink)] group-hover:text-[var(--cs-bronze-deep)] transition-colors">
                        {article.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--cs-muted)] line-clamp-3">
                        {article.summary}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--cs-border)] px-5 py-3">
                    <button
                      type="button"
                      onClick={() => openArticle(article.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cs-ink)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
                    >
                      {done ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--cs-sage-deep)]" aria-hidden="true" />
                          <span className="text-[var(--cs-sage-deep)]">Completed &middot; Re-read</span>
                        </>
                      ) : (
                        <>
                          <span>Read Article</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-pressed={bookmarked}
                      aria-label={bookmarked ? `Remove bookmark for ${article.title}` : `Bookmark ${article.title}`}
                      onClick={() => toggleBookmark(article.id)}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors whitespace-nowrap shrink-0 ${
                        bookmarked
                          ? 'text-[var(--cs-bronze-deep)]'
                          : 'text-[var(--cs-muted)] hover:text-[var(--cs-ink)]'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${bookmarked ? 'fill-[var(--cs-bronze)]' : ''}`}
                        aria-hidden="true"
                      />
                      {bookmarked ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Video-Learning Cards */}
      <section aria-labelledby="videos-heading" className="space-y-5 border-t border-[var(--cs-border)] pt-10">
        <div className="max-w-2xl space-y-1.5">
          <p className="cs-mono-label text-[var(--cs-bronze-deep)]">Visual Learning Resources</p>
          <h2 id="videos-heading" className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)]">
            Short Video-Learning Guides
          </h2>
          <p className="text-sm text-[var(--cs-muted)]">
            Curated links to official awareness video campaigns and beginner-friendly security walkthroughs (opens externally).
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {VIDEO_LEARNING_CARDS.map((video) => {
            const safeUrl = isSafeHttpUrl(video.url) ? video.url : 'https://cybercrime.gov.in/';
            return (
              <GlassCard key={video.id} hover className="group flex flex-col overflow-hidden">
                <ThumbnailImage
                  src={video.thumbnail}
                  alt={video.thumbnailAlt}
                  className="aspect-[16/9] w-full"
                  iconOverlay={
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center bg-[#171A19]/35 transition-colors group-hover:bg-[#171A19]/20"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#F4F0E8]/40 bg-[#171A19]/85 text-[#F4F0E8]">
                        <Play className="ml-0.5 h-4 w-4 fill-[#F4F0E8]" />
                      </div>
                    </div>
                  }
                />

                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--cs-muted-subtle)]">
                      <span className="cs-mono-label text-[var(--cs-bronze-deep)]">{video.source}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="font-mono">{video.duration}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold leading-snug text-[var(--cs-ink)]">
                      {video.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--cs-muted)]">{video.summary}</p>
                  </div>

                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cs-btn-secondary min-h-9 w-full px-4 py-2 text-xs whitespace-nowrap shrink-0"
                  >
                    <span>{video.ctaLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#171A19]/75 p-4 backdrop-blur-[2px] sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-article-title"
          onClick={() => setActiveArticleId(null)}
        >
          <div
            className="my-4 w-full max-w-3xl overflow-hidden rounded-lg border border-[var(--cs-border)] bg-[var(--cs-paper)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Thumbnail */}
            <div className="relative h-52 sm:h-60 w-full overflow-hidden bg-[#171A19]">
              <img
                src={activeArticle.thumbnail}
                alt={activeArticle.thumbnailAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center opacity-70"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#171A19] via-[#171A19]/65 to-transparent"
              />
              <button
                type="button"
                aria-label={t.a11y.close}
                onClick={() => {
                  stopSpeaking();
                  setActiveArticleId(null);
                }}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-md border border-[#F4F0E8]/25 bg-[#171A19]/80 text-[#F4F0E8] hover:bg-[#171A19]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="absolute inset-x-0 bottom-0 p-6 space-y-2 text-[#F4F0E8]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#E9E6DD]/85">
                    <span className="cs-mono-label text-[#A9C9A3]">
                      {t.learningHub.categories[activeArticle.category] || activeArticle.category}
                    </span>
                    <span aria-hidden="true">&middot;</span>
                    <span>{activeArticle.level}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="font-mono">{activeArticle.readMinutes} min read</span>
                  </div>
                  <ReadAloudButton
                    speechKey={`hub-art-${activeArticle.id}`}
                    text={`${activeArticle.title}. ${activeArticle.summary}. ${activeArticle.sections.map((s) => `${s.heading}. ${s.paragraphs.join(' ')}`).join(' ')}`}
                  />
                </div>
                <h2
                  id="reader-article-title"
                  className="font-display text-xl font-semibold leading-snug text-[#F4F0E8] sm:text-2xl"
                >
                  {activeArticle.title}
                </h2>
              </div>
            </div>

            {/* Body Content */}
            <div className="max-h-[65vh] overflow-y-auto p-6 space-y-6">
              <p className="text-sm leading-relaxed text-[var(--cs-ink)] sm:text-base">
                {activeArticle.summary}
              </p>

              {activeArticle.sections.map((section) => (
                <div key={section.heading} className="space-y-2.5">
                  <h3 className="font-display text-base font-semibold text-[var(--cs-ink)]">
                    {section.heading}
                  </h3>
                  {section.paragraphs.map((para) => (
                    <p key={para} className="text-sm leading-relaxed text-[var(--cs-muted)]">
                      {para}
                    </p>
                  ))}
                </div>
              ))}

              <div className="rounded-md border border-[var(--cs-bronze)]/45 bg-[var(--cs-bronze-soft)] p-5 space-y-2">
                <p className="cs-mono-label text-[var(--cs-bronze-deep)]">
                  Practical Example &middot; {activeArticle.practicalExample.title}
                </p>
                <p className="text-sm leading-relaxed text-[var(--cs-ink)]">
                  {activeArticle.practicalExample.scenario}
                </p>
                <p className="text-xs leading-relaxed text-[var(--cs-sage-deep)]">
                  What to remember: {activeArticle.practicalExample.lesson}
                </p>
              </div>

              <div className="grid gap-6 border-t border-[var(--cs-border)] pt-5 md:grid-cols-2">
                <div className="space-y-2.5">
                  <h3 className="cs-mono-label text-[var(--cs-bronze-deep)]">Key Takeaways</h3>
                  <ul className="space-y-2 text-sm text-[var(--cs-ink)] list-disc pl-5">
                    {activeArticle.keyTakeaways.map((point) => (
                      <li key={point} className="leading-relaxed">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="cs-mono-label text-[var(--cs-sage-deep)]">Action Checklist</h3>
                  <ul className="space-y-2 text-sm text-[var(--cs-ink)]">
                    {activeArticle.checklist.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-sage-deep)]"
                          aria-hidden="true"
                        />
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cs-border)] bg-[var(--cs-surface)] px-6 py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={completedArticleIds.includes(activeArticle.id)}
                  onClick={() => onCompleteArticle(activeArticle.id, 30)}
                  className={`inline-flex min-h-10 items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    completedArticleIds.includes(activeArticle.id)
                      ? 'border border-[var(--cs-sage)] bg-[var(--cs-sage-soft)] text-[var(--cs-sage-deep)]'
                      : 'cs-btn-primary'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {completedArticleIds.includes(activeArticle.id)
                    ? 'Marked Completed'
                    : 'Mark as Completed (+30 XP)'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleBookmark(activeArticle.id)}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    bookmarks.includes(activeArticle.id)
                      ? 'border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]'
                      : 'cs-btn-secondary'
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${bookmarks.includes(activeArticle.id) ? 'fill-[var(--cs-bronze)]' : ''}`}
                    aria-hidden="true"
                  />
                  {bookmarks.includes(activeArticle.id) ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>

              {onNavigate && activeArticle.recommendedRoute && activeArticle.recommendedLabel && (
                <button
                  type="button"
                  onClick={() => {
                    const route = activeArticle.recommendedRoute!;
                    setActiveArticleId(null);
                    onNavigate(route);
                  }}
                  className="cs-btn-secondary min-h-10 px-4 py-2 text-xs whitespace-nowrap shrink-0"
                >
                  <span>{activeArticle.recommendedLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
