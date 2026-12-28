import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Edit3,
  Megaphone,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AnnouncementRecord,
  CmsArticleRecord,
  CmsCategoryRecord,
  CmsQuizQuestionRecord,
  LearningLevel,
  QuizCategory,
} from '../../types/cybershield';
import {
  ADMIN_LIMITS,
  validateAnnouncementInput,
  validateCmsArticleInput,
  validateCmsCategoryInput,
  validateCmsQuizInput,
} from '../../utils/security';
import { GlassCard } from '../CyberUI';
import { AdminConfirmDialog } from './AdminConfirmDialog';

export type AdminCmsSection = 'articles' | 'quizzes' | 'categories' | 'announcements';

interface AdminContentManagerProps {
  section: AdminCmsSection;
  articles: CmsArticleRecord[];
  quizQuestions: CmsQuizQuestionRecord[];
  categories: CmsCategoryRecord[];
  announcements: AnnouncementRecord[];
  onCreateArticle: (
    data: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateArticle: (
    id: string,
    data: Omit<CmsArticleRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteArticle: (id: string) => Promise<void>;
  onCreateQuizQuestion: (
    data: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateQuizQuestion: (
    id: string,
    data: Omit<CmsQuizQuestionRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteQuizQuestion: (id: string) => Promise<void>;
  onCreateCategory: (
    data: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateCategory: (
    id: string,
    data: Omit<CmsCategoryRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onCreateAnnouncement: (
    data: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onUpdateAnnouncement: (
    id: string,
    data: Omit<AnnouncementRecord, 'id' | 'createdByUid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
}

const QUIZ_CATEGORY_OPTIONS: Array<{ value: QuizCategory; label: string }> = [
  { value: 'phishing', label: 'Phishing Awareness' },
  { value: 'digital_arrest', label: 'Digital Arrest Scams' },
  { value: 'malicious_apps', label: 'Malicious Applications' },
  { value: 'password_security', label: 'Password & Account Security' },
  { value: 'payment_safety', label: 'Online Payment Safety' },
  { value: 'general_awareness', label: 'General Cybersecurity' },
];

const DEFAULT_ARTICLE_CATEGORIES = [
  'Phishing Awareness',
  'Digital Arrest Scam Prevention',
  'Mobile Application Security',
  'Online Banking Safety',
  'Password Protection',
  'Social Media Security',
  'Identity Theft Prevention',
  'Safe Internet Practices',
];

const INPUT_CLASS =
  'w-full rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3 py-2 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none';

export function AdminContentManager({
  section,
  articles,
  quizQuestions,
  categories,
  announcements,
  onCreateArticle,
  onUpdateArticle,
  onDeleteArticle,
  onCreateQuizQuestion,
  onUpdateQuizQuestion,
  onDeleteQuizQuestion,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onCreateAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
}: AdminContentManagerProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Confirm delete dialog
  const [pendingDelete, setPendingDelete] = useState<{
    label: string;
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Article form state
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleTitle, setArticleTitle] = useState('');
  const [articleCategory, setArticleCategory] = useState('Phishing Awareness');
  const [articleLevel, setArticleLevel] = useState<LearningLevel>('Beginner');
  const [articleReadMinutes, setArticleReadMinutes] = useState('5');
  const [articleSummary, setArticleSummary] = useState('');
  const [articleBody, setArticleBody] = useState('');

  // Quiz question form state
  const [editingQuizId, setEditingQuizId] = useState<string | null>(null);
  const [quizCategory, setQuizCategory] = useState<QuizCategory>('phishing');
  const [quizDifficulty, setQuizDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptions, setQuizOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [quizCorrectIndex, setQuizCorrectIndex] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState('');

  // Category form state
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catStatus, setCatStatus] = useState<'active' | 'archived'>('active');

  // Announcement form state
  const [editingAnnouncementId, setEditingAnnouncementId] = useState<string | null>(null);
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annSeverity, setAnnSeverity] = useState<'info' | 'warning' | 'urgent'>('info');
  const [annActive, setAnnActive] = useState(true);

  const availableCategoryNames = useMemo(() => {
    const names = new Set(DEFAULT_ARTICLE_CATEGORIES);
    for (const c of categories) {
      if (c.status === 'active' && c.name.trim()) names.add(c.name.trim());
    }
    return Array.from(names);
  }, [categories]);

  const flashSuccess = (msg: string) => {
    setErrors([]);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg((prev) => (prev === msg ? null : prev)), 3000);
  };

  // --- Articles ---
  const resetArticleForm = () => {
    setEditingArticleId(null);
    setArticleTitle('');
    setArticleCategory('Phishing Awareness');
    setArticleLevel('Beginner');
    setArticleReadMinutes('5');
    setArticleSummary('');
    setArticleBody('');
    setErrors([]);
  };

  const handleSubmitArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: articleTitle.trim(),
      category: articleCategory.trim(),
      level: articleLevel,
      readMinutes: Number(articleReadMinutes),
      summary: articleSummary.trim(),
      body: articleBody.trim(),
    };
    const check = validateCmsArticleInput(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setSaving(true);
    setErrors([]);
    try {
      if (editingArticleId) {
        await onUpdateArticle(editingArticleId, payload);
        flashSuccess('Article updated.');
      } else {
        await onCreateArticle(payload);
        flashSuccess('Article published.');
      }
      resetArticleForm();
    } catch {
      setErrors(['Failed to save article. Confirm administrator permissions and retry.']);
    } finally {
      setSaving(false);
    }
  };

  // --- Quiz Questions ---
  const resetQuizForm = () => {
    setEditingQuizId(null);
    setQuizCategory('phishing');
    setQuizDifficulty('Beginner');
    setQuizQuestion('');
    setQuizOptions(['', '', '', '']);
    setQuizCorrectIndex(0);
    setQuizExplanation('');
    setErrors([]);
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      category: quizCategory,
      difficulty: quizDifficulty,
      question: quizQuestion.trim(),
      options: quizOptions.map((o) => o.trim()) as [string, string, string, string],
      correctIndex: quizCorrectIndex,
      explanation: quizExplanation.trim(),
    };
    const check = validateCmsQuizInput(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setSaving(true);
    setErrors([]);
    try {
      if (editingQuizId) {
        await onUpdateQuizQuestion(editingQuizId, payload);
        flashSuccess('Quiz question updated.');
      } else {
        await onCreateQuizQuestion(payload);
        flashSuccess('Quiz question added.');
      }
      resetQuizForm();
    } catch {
      setErrors(['Failed to save quiz question. Confirm administrator permissions and retry.']);
    } finally {
      setSaving(false);
    }
  };

  // --- Categories ---
  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCatName('');
    setCatDesc('');
    setCatStatus('active');
    setErrors([]);
  };

  const handleSubmitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: catName.trim(),
      description: catDesc.trim(),
      status: catStatus,
    };
    const check = validateCmsCategoryInput(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setSaving(true);
    setErrors([]);
    try {
      if (editingCategoryId) {
        await onUpdateCategory(editingCategoryId, payload);
        flashSuccess('Category updated.');
      } else {
        await onCreateCategory(payload);
        flashSuccess('Category created.');
      }
      resetCategoryForm();
    } catch {
      setErrors(['Failed to save category. Confirm administrator permissions and retry.']);
    } finally {
      setSaving(false);
    }
  };

  // --- Announcements ---
  const resetAnnouncementForm = () => {
    setEditingAnnouncementId(null);
    setAnnTitle('');
    setAnnMessage('');
    setAnnSeverity('info');
    setAnnActive(true);
    setErrors([]);
  };

  const handleSubmitAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: annTitle.trim(),
      message: annMessage.trim(),
      severity: annSeverity,
      active: annActive,
    };
    const check = validateAnnouncementInput(payload);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    setSaving(true);
    setErrors([]);
    try {
      if (editingAnnouncementId) {
        await onUpdateAnnouncement(editingAnnouncementId, payload);
        flashSuccess('Announcement updated.');
      } else {
        await onCreateAnnouncement(payload);
        flashSuccess('Announcement published.');
      }
      resetAnnouncementForm();
    } catch {
      setErrors(['Failed to save announcement. Confirm administrator permissions and retry.']);
    } finally {
      setSaving(false);
    }
  };

  const runConfirmedDelete = async () => {
    if (!pendingDelete) return;
    setSaving(true);
    try {
      await pendingDelete.onConfirm();
      flashSuccess(`${pendingDelete.label} deleted.`);
      setPendingDelete(null);
    } catch {
      setErrors(['Delete failed. Confirm administrator permissions and retry.']);
      setPendingDelete(null);
    } finally {
      setSaving(false);
    }
  };

  const feedbackBanner = (
    <>
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] px-3.5 py-2.5 text-xs text-[var(--cs-sage-deep)]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errors.length > 0 && (
        <div
          role="alert"
          className="space-y-1 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--cs-danger)]"
        >
          {errors.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="space-y-6">
      {section === 'articles' && (
        <>
          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">
                  {editingArticleId ? 'Edit Cybersecurity Article' : 'Add Cybersecurity Article'}
                </h3>
                <p className="text-xs text-[var(--cs-muted)]">
                  Publish validated educational articles to Firestore for the Learning Hub.
                </p>
              </div>
              {editingArticleId && (
                <button
                  type="button"
                  onClick={resetArticleForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] px-3 py-1.5 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel Edit
                </button>
              )}
            </div>
            {feedbackBanner}
            <form onSubmit={handleSubmitArticle} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6 space-y-1.5">
                <label htmlFor="cms-art-title" className="text-xs font-medium text-[var(--cs-muted)]">
                  Title
                </label>
                <input
                  id="cms-art-title"
                  type="text"
                  maxLength={ADMIN_LIMITS.ARTICLE_TITLE_MAX}
                  value={articleTitle}
                  onChange={(e) => setArticleTitle(e.target.value)}
                  placeholder="e.g. How to verify UPI collect requests safely"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-3 space-y-1.5">
                <label htmlFor="cms-art-cat" className="text-xs font-medium text-[var(--cs-muted)]">
                  Category
                </label>
                <select
                  id="cms-art-cat"
                  value={articleCategory}
                  onChange={(e) => setArticleCategory(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {availableCategoryNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="cms-art-level" className="text-xs font-medium text-[var(--cs-muted)]">
                  Level
                </label>
                <select
                  id="cms-art-level"
                  value={articleLevel}
                  onChange={(e) => setArticleLevel(e.target.value as LearningLevel)}
                  className={INPUT_CLASS}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="sm:col-span-1 space-y-1.5">
                <label htmlFor="cms-art-mins" className="text-xs font-medium text-[var(--cs-muted)]">
                  Mins
                </label>
                <input
                  id="cms-art-mins"
                  type="number"
                  min={ADMIN_LIMITS.ARTICLE_READ_MIN}
                  max={ADMIN_LIMITS.ARTICLE_READ_MAX}
                  value={articleReadMinutes}
                  onChange={(e) => setArticleReadMinutes(e.target.value)}
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
              <div className="sm:col-span-12 space-y-1.5">
                <label htmlFor="cms-art-summary" className="text-xs font-medium text-[var(--cs-muted)]">
                  Summary ({articleSummary.length}/{ADMIN_LIMITS.ARTICLE_SUMMARY_MAX})
                </label>
                <input
                  id="cms-art-summary"
                  type="text"
                  maxLength={ADMIN_LIMITS.ARTICLE_SUMMARY_MAX}
                  value={articleSummary}
                  onChange={(e) => setArticleSummary(e.target.value)}
                  placeholder="Short plain-language summary shown on article cards"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-12 space-y-1.5">
                <label htmlFor="cms-art-body" className="text-xs font-medium text-[var(--cs-muted)]">
                  Article Body ({articleBody.length}/{ADMIN_LIMITS.ARTICLE_BODY_MAX})
                </label>
                <textarea
                  id="cms-art-body"
                  rows={5}
                  maxLength={ADMIN_LIMITS.ARTICLE_BODY_MAX}
                  value={articleBody}
                  onChange={(e) => setArticleBody(e.target.value)}
                  placeholder="Write clear steps, practical examples, and safety reminders..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-12 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving…' : editingArticleId ? 'Update Article' : 'Publish Article'}
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">
              Managed Articles ({articles.length})
            </h3>
            {articles.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--cs-border)] p-6 text-center text-xs text-[var(--cs-muted)]">
                No custom CMS articles published yet. Built-in Learning Hub guides remain active.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="border-b border-[var(--cs-border)] text-[var(--cs-muted)]">
                    <tr>
                      <th className="py-2.5 pr-4 font-medium">Title</th>
                      <th className="py-2.5 pr-4 font-medium">Category</th>
                      <th className="py-2.5 pr-4 font-medium">Level</th>
                      <th className="py-2.5 pr-4 font-medium">Read</th>
                      <th className="py-2.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--cs-border)]">
                    {articles.map((art) => (
                      <tr key={art.id} className="text-[var(--cs-ink)]">
                        <td className="py-3 pr-4">
                          <p className="font-medium text-[var(--cs-ink)]">{art.title}</p>
                          <p className="mt-0.5 line-clamp-1 text-[var(--cs-muted)]">{art.summary}</p>
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">{art.category}</td>
                        <td className="py-3 pr-4 whitespace-nowrap text-[var(--cs-bronze-deep)]">{art.level}</td>
                        <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                          {art.readMinutes} min
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingArticleId(art.id || null);
                                setArticleTitle(art.title);
                                setArticleCategory(art.category);
                                setArticleLevel(art.level);
                                setArticleReadMinutes(String(art.readMinutes));
                                setArticleSummary(art.summary);
                                setArticleBody(art.body);
                                setErrors([]);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                            >
                              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            {art.id && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({
                                    label: 'Article',
                                    title: 'Delete Article?',
                                    description: `Permanently delete "${art.title}" from Firestore? This cannot be undone.`,
                                    onConfirm: () => onDeleteArticle(art.id!),
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-2.5 py-1 text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </>
      )}

      {section === 'quizzes' && (
        <>
          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">
                  {editingQuizId ? 'Edit Quiz Question' : 'Add Quiz Question'}
                </h3>
                <p className="text-xs text-[var(--cs-muted)]">
                  Manage custom multiple-choice questions, correct answers, and explanations.
                </p>
              </div>
              {editingQuizId && (
                <button
                  type="button"
                  onClick={resetQuizForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] px-3 py-1.5 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel Edit
                </button>
              )}
            </div>
            {feedbackBanner}
            <form onSubmit={handleSubmitQuiz} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6 space-y-1.5">
                <label htmlFor="cms-quiz-cat" className="text-xs font-medium text-[var(--cs-muted)]">
                  Quiz Category
                </label>
                <select
                  id="cms-quiz-cat"
                  value={quizCategory}
                  onChange={(e) => setQuizCategory(e.target.value as QuizCategory)}
                  className={INPUT_CLASS}
                >
                  {QUIZ_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-6 space-y-1.5">
                <label htmlFor="cms-quiz-diff" className="text-xs font-medium text-[var(--cs-muted)]">
                  Difficulty
                </label>
                <select
                  id="cms-quiz-diff"
                  value={quizDifficulty}
                  onChange={(e) =>
                    setQuizDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')
                  }
                  className={INPUT_CLASS}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="sm:col-span-12 space-y-1.5">
                <label htmlFor="cms-quiz-q" className="text-xs font-medium text-[var(--cs-muted)]">
                  Question Prompt
                </label>
                <input
                  id="cms-quiz-q"
                  type="text"
                  maxLength={ADMIN_LIMITS.QUIZ_QUESTION_MAX}
                  value={quizQuestion}
                  onChange={(e) => setQuizQuestion(e.target.value)}
                  placeholder="Write a clear single-question scenario..."
                  className={INPUT_CLASS}
                />
              </div>
              {([0, 1, 2, 3] as const).map((idx) => (
                <div key={idx} className="sm:col-span-6 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`cms-quiz-opt-${idx}`}
                      className="text-xs font-medium text-[var(--cs-muted)]"
                    >
                      Option {idx + 1}
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--cs-bronze-deep)] cursor-pointer">
                      <input
                        type="radio"
                        name="cms-correct-answer"
                        checked={quizCorrectIndex === idx}
                        onChange={() => setQuizCorrectIndex(idx)}
                        className="accent-[#7A5430]"
                      />
                      Correct answer
                    </label>
                  </div>
                  <input
                    id={`cms-quiz-opt-${idx}`}
                    type="text"
                    maxLength={ADMIN_LIMITS.QUIZ_OPTION_MAX}
                    value={quizOptions[idx]}
                    onChange={(e) => {
                      const next = [...quizOptions] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setQuizOptions(next);
                    }}
                    placeholder={`Answer choice ${idx + 1}`}
                    className={INPUT_CLASS}
                  />
                </div>
              ))}
              <div className="sm:col-span-12 space-y-1.5">
                <label htmlFor="cms-quiz-exp" className="text-xs font-medium text-[var(--cs-muted)]">
                  Explanation ({quizExplanation.length}/{ADMIN_LIMITS.QUIZ_EXPLANATION_MAX})
                </label>
                <textarea
                  id="cms-quiz-exp"
                  rows={3}
                  maxLength={ADMIN_LIMITS.QUIZ_EXPLANATION_MAX}
                  value={quizExplanation}
                  onChange={(e) => setQuizExplanation(e.target.value)}
                  placeholder="Explain why the correct answer keeps citizens safe..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-12 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving…' : editingQuizId ? 'Update Question' : 'Add Question'}
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">
              Custom Quiz Bank ({quizQuestions.length})
            </h3>
            {quizQuestions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--cs-border)] p-6 text-center text-xs text-[var(--cs-muted)]">
                No custom quiz questions created yet. Default 60-question bank remains active.
              </p>
            ) : (
              <div className="divide-y divide-[var(--cs-border)]">
                {quizQuestions.map((q) => (
                  <div key={q.id} className="space-y-2 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 max-w-2xl">
                        <p className="text-[11px] font-medium text-[var(--cs-bronze-deep)]">
                          {QUIZ_CATEGORY_OPTIONS.find((c) => c.value === q.category)?.label || q.category} · {q.difficulty}
                        </p>
                        <p className="text-sm font-semibold text-[var(--cs-ink)]">{q.question}</p>
                        <p className="text-xs text-[var(--cs-sage-deep)]">
                          Correct Answer: {q.options[q.correctIndex]}
                        </p>
                        <p className="text-xs text-[var(--cs-muted)]">{q.explanation}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQuizId(q.id || null);
                            setQuizCategory(q.category);
                            setQuizDifficulty(q.difficulty);
                            setQuizQuestion(q.question);
                            setQuizOptions([...q.options] as [string, string, string, string]);
                            setQuizCorrectIndex(q.correctIndex);
                            setQuizExplanation(q.explanation);
                            setErrors([]);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-xs text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        {q.id && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                label: 'Quiz question',
                                title: 'Delete Quiz Question?',
                                description: 'Permanently delete this custom quiz question and its explanation?',
                                onConfirm: () => onDeleteQuizQuestion(q.id!),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-2.5 py-1 text-xs text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </>
      )}

      {section === 'categories' && (
        <>
          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">
                  {editingCategoryId ? 'Edit Learning Category' : 'Add Learning Category'}
                </h3>
                <p className="text-xs text-[var(--cs-muted)]">
                  Organize awareness modules and archive outdated categories cleanly.
                </p>
              </div>
              {editingCategoryId && (
                <button
                  type="button"
                  onClick={resetCategoryForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] px-3 py-1.5 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel Edit
                </button>
              )}
            </div>
            {feedbackBanner}
            <form onSubmit={handleSubmitCategory} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5 space-y-1.5">
                <label htmlFor="cms-cat-name" className="text-xs font-medium text-[var(--cs-muted)]">
                  Category Name
                </label>
                <input
                  id="cms-cat-name"
                  type="text"
                  maxLength={ADMIN_LIMITS.CATEGORY_NAME_MAX}
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Senior Citizen Fraud Safety"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-3 space-y-1.5">
                <label htmlFor="cms-cat-status" className="text-xs font-medium text-[var(--cs-muted)]">
                  Status
                </label>
                <select
                  id="cms-cat-status"
                  value={catStatus}
                  onChange={(e) => setCatStatus(e.target.value as 'active' | 'archived')}
                  className={INPUT_CLASS}
                >
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="sm:col-span-4 space-y-1.5">
                <label htmlFor="cms-cat-desc" className="text-xs font-medium text-[var(--cs-muted)]">
                  Short Description
                </label>
                <input
                  id="cms-cat-desc"
                  type="text"
                  maxLength={ADMIN_LIMITS.CATEGORY_DESC_MAX}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Brief focus for this learning track"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-12 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving…' : editingCategoryId ? 'Update Category' : 'Add Category'}
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">
              Custom Learning Categories ({categories.length})
            </h3>
            {categories.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--cs-border)] p-6 text-center text-xs text-[var(--cs-muted)]">
                No custom categories added yet. All 8 core CyberShield categories remain available.
              </p>
            ) : (
              <div className="divide-y divide-[var(--cs-border)]">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <div className="space-y-0.5 max-w-xl">
                      <p className="text-sm font-semibold text-[var(--cs-ink)]">
                        {cat.name}{' '}
                        <span
                          className={`ml-2 text-[11px] font-medium ${
                            cat.status === 'active' ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted)]'
                          }`}
                        >
                          ({cat.status})
                        </span>
                      </p>
                      <p className="text-xs text-[var(--cs-muted)]">{cat.description}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {cat.id && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onUpdateCategory(cat.id!, {
                                name: cat.name,
                                description: cat.description,
                                status: cat.status === 'active' ? 'archived' : 'active',
                              });
                              flashSuccess(
                                cat.status === 'active' ? 'Category archived.' : 'Category restored.'
                              );
                            } catch {
                              setErrors(['Failed to update category status.']);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-xs text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                        >
                          {cat.status === 'active' ? (
                            <>
                              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                              Archive
                            </>
                          ) : (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              Restore
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategoryId(cat.id || null);
                          setCatName(cat.name);
                          setCatDesc(cat.description);
                          setCatStatus(cat.status);
                          setErrors([]);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-xs text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      {cat.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              label: 'Category',
                              title: 'Delete Category?',
                              description: `Permanently delete "${cat.name}" from Firestore?`,
                              onConfirm: () => onDeleteCategory(cat.id!),
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-2.5 py-1 text-xs text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </>
      )}

      {section === 'announcements' && (
        <>
          <GlassCard className="p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--cs-ink)]">
                  {editingAnnouncementId ? 'Edit Awareness Announcement' : 'Publish Awareness Announcement'}
                </h3>
                <p className="text-xs text-[var(--cs-muted)]">
                  Active announcements appear across the CyberShield top banner for all citizens.
                </p>
              </div>
              {editingAnnouncementId && (
                <button
                  type="button"
                  onClick={resetAnnouncementForm}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] px-3 py-1.5 text-xs text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel Edit
                </button>
              )}
            </div>
            {feedbackBanner}
            <form onSubmit={handleSubmitAnnouncement} className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6 space-y-1.5">
                <label htmlFor="cms-ann-title" className="text-xs font-medium text-[var(--cs-muted)]">
                  Announcement Headline
                </label>
                <input
                  id="cms-ann-title"
                  type="text"
                  maxLength={ADMIN_LIMITS.ANNOUNCEMENT_TITLE_MAX}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Alert: Fake courier customs video calls rising"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-3 space-y-1.5">
                <label htmlFor="cms-ann-sev" className="text-xs font-medium text-[var(--cs-muted)]">
                  Severity
                </label>
                <select
                  id="cms-ann-sev"
                  value={annSeverity}
                  onChange={(e) => setAnnSeverity(e.target.value as 'info' | 'warning' | 'urgent')}
                  className={INPUT_CLASS}
                >
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="urgent">Urgent Alert</option>
                </select>
              </div>
              <div className="sm:col-span-3 flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--cs-ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annActive}
                    onChange={(e) => setAnnActive(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#7A5430]"
                  />
                  Show publicly now
                </label>
              </div>
              <div className="sm:col-span-12 space-y-1.5">
                <label htmlFor="cms-ann-msg" className="text-xs font-medium text-[var(--cs-muted)]">
                  Message ({annMessage.length}/{ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MAX})
                </label>
                <textarea
                  id="cms-ann-msg"
                  rows={3}
                  maxLength={ADMIN_LIMITS.ANNOUNCEMENT_MESSAGE_MAX}
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  placeholder="Share clear, calm, actionable safety guidance for citizens..."
                  className={INPUT_CLASS}
                />
              </div>
              <div className="sm:col-span-12 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Megaphone className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving…' : editingAnnouncementId ? 'Update Announcement' : 'Publish Announcement'}
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-[var(--cs-ink)]">
              Announcements ({announcements.length})
            </h3>
            {announcements.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--cs-border)] p-6 text-center text-xs text-[var(--cs-muted)]">
                No awareness announcements published yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--cs-border)]">
                {announcements.map((ann) => {
                  const sevClass =
                    ann.severity === 'urgent'
                      ? 'text-[var(--cs-danger)]'
                      : ann.severity === 'warning'
                      ? 'text-[var(--cs-bronze-deep)]'
                      : 'text-[var(--cs-bronze-deep)]';
                  return (
                    <div key={ann.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className={`font-semibold uppercase ${sevClass}`}>
                            {ann.severity}
                          </span>
                          <span className="text-[var(--cs-muted-subtle)]">·</span>
                          <span className={ann.active ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted)]'}>
                            {ann.active ? 'Live banner' : 'Hidden'}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[var(--cs-ink)]">{ann.title}</p>
                        <p className="text-xs text-[var(--cs-muted)]">{ann.message}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {ann.id && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await onUpdateAnnouncement(ann.id!, {
                                  title: ann.title,
                                  message: ann.message,
                                  severity: ann.severity,
                                  active: !ann.active,
                                });
                                flashSuccess(ann.active ? 'Announcement hidden.' : 'Announcement set live.');
                              } catch {
                                setErrors(['Failed to update announcement status.']);
                              }
                            }}
                            className="rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-xs text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
                          >
                            {ann.active ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAnnouncementId(ann.id || null);
                            setAnnTitle(ann.title);
                            setAnnMessage(ann.message);
                            setAnnSeverity(ann.severity);
                            setAnnActive(ann.active);
                            setErrors([]);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-border)] bg-[var(--cs-surface)] px-2.5 py-1 text-xs text-[var(--cs-ink)] hover:bg-[var(--cs-surface)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        {ann.id && (
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                label: 'Announcement',
                                title: 'Delete Announcement?',
                                description: `Permanently delete "${ann.title}"?`,
                                onConfirm: () => onDeleteAnnouncement(ann.id!),
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] px-2.5 py-1 text-xs text-[var(--cs-danger)] hover:bg-[var(--cs-danger-soft)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </>
      )}

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title || ''}
        description={pendingDelete?.description || ''}
        confirmLabel="Confirm Delete"
        tone="danger"
        busy={saving}
        onConfirm={runConfirmedDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
