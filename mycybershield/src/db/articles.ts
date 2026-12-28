import { desc, eq } from 'drizzle-orm';
import { db, isSqlConfigured } from './index.ts';
import { articles } from './schema.ts';
import { LEARNING_HUB_ARTICLES } from '../data/learningHubData.ts';

const DB_ERROR_MSG = 'Database operation failed. Please try again shortly.';

export interface ArticleInput {
  slug?: string;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
  content: string;
  readingTime: number;
  thumbnail?: string;
  thumbnailAlt?: string;
}

function makeSlug(title: string, fallback?: string): string {
  if (fallback && fallback.trim()) {
    return fallback
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }
  const base = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${base || 'article'}-${Date.now().toString(36)}`;
}

function formatSeedArticleContent(article: (typeof LEARNING_HUB_ARTICLES)[number]): string {
  const parts: string[] = [];
  for (const section of article.sections) {
    parts.push(`## ${section.heading}`);
    for (const para of section.paragraphs) {
      parts.push(para);
    }
  }
  parts.push(`## Practical Example: ${article.practicalExample.title}`);
  parts.push(article.practicalExample.scenario);
  parts.push(`Lesson: ${article.practicalExample.lesson}`);
  return parts.join('\n\n');
}

let seedPromise: Promise<void> | null = null;
let warnedDbFallback = false;

function getFallbackArticles() {
  const now = new Date();
  return LEARNING_HUB_ARTICLES.map((art, index) => ({
    id: index + 1,
    slug: art.id,
    title: art.title.slice(0, 140),
    category: art.category.slice(0, 80),
    level: art.level,
    summary: art.summary.slice(0, 360),
    content: formatSeedArticleContent(art),
    readingTime: art.readMinutes,
    thumbnail: art.thumbnail,
    thumbnailAlt: art.thumbnailAlt.slice(0, 200),
    createdAt: now,
    updatedAt: now,
  }));
}

function getPgErrorCode(error: unknown): string {
  let curr: unknown = error;
  for (let i = 0; i < 4 && curr && typeof curr === 'object'; i++) {
    const code = (curr as { code?: unknown }).code;
    if (typeof code === 'string' && code) return code;
    curr = (curr as { cause?: unknown }).cause;
  }
  return '';
}

function warnFallbackOnce(reason: string) {
  if (warnedDbFallback) return;
  warnedDbFallback = true;
  console.warn(`Learning articles falling back to built-in dataset: ${reason}`);
}

export async function ensureDefaultArticlesSeeded(): Promise<boolean> {
  if (!isSqlConfigured()) {
    return false;
  }
  if (seedPromise) {
    await seedPromise;
    return true;
  }
  seedPromise = (async () => {
    try {
      for (const art of LEARNING_HUB_ARTICLES) {
        await db
          .insert(articles)
          .values({
            slug: art.id,
            title: art.title.slice(0, 140),
            category: art.category.slice(0, 80),
            level: art.level,
            summary: art.summary.slice(0, 360),
            content: formatSeedArticleContent(art),
            readingTime: art.readMinutes,
            thumbnail: art.thumbnail,
            thumbnailAlt: art.thumbnailAlt.slice(0, 200),
          })
          .onConflictDoNothing({ target: articles.slug });
      }
    } catch (error) {
      seedPromise = null;
      const code = getPgErrorCode(error);
      warnFallbackOnce(code ? `SQL error (${code})` : 'database unavailable');
      throw new Error(DB_ERROR_MSG, { cause: error });
    }
  })();
  await seedPromise;
  return true;
}

export async function listArticlesFromDb() {
  if (!isSqlConfigured()) {
    return getFallbackArticles();
  }
  try {
    await ensureDefaultArticlesSeeded();
    return await db
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        category: articles.category,
        level: articles.level,
        summary: articles.summary,
        content: articles.content,
        readingTime: articles.readingTime,
        thumbnail: articles.thumbnail,
        thumbnailAlt: articles.thumbnailAlt,
        createdAt: articles.createdAt,
        updatedAt: articles.updatedAt,
      })
      .from(articles)
      .orderBy(desc(articles.createdAt))
      .limit(200);
  } catch (error) {
    const code = getPgErrorCode(error);
    warnFallbackOnce(code ? `SQL error (${code})` : 'database unavailable');
    return getFallbackArticles();
  }
}

export async function createArticleInDb(input: ArticleInput) {
  try {
    const slug = makeSlug(input.title, input.slug);
    const [inserted] = await db
      .insert(articles)
      .values({
        slug,
        title: input.title.trim().slice(0, 140),
        category: input.category.trim().slice(0, 80),
        level: input.level,
        summary: input.summary.trim().slice(0, 360),
        content: input.content.trim().slice(0, 12000),
        readingTime: Math.max(1, Math.min(60, Math.round(input.readingTime))),
        thumbnail: (input.thumbnail || '').trim().slice(0, 300),
        thumbnailAlt: (input.thumbnailAlt || input.title).trim().slice(0, 200),
      })
      .onConflictDoUpdate({
        target: articles.slug,
        set: {
          title: input.title.trim().slice(0, 140),
          category: input.category.trim().slice(0, 80),
          level: input.level,
          summary: input.summary.trim().slice(0, 360),
          content: input.content.trim().slice(0, 12000),
          readingTime: Math.max(1, Math.min(60, Math.round(input.readingTime))),
          updatedAt: new Date(),
        },
      })
      .returning();
    return inserted;
  } catch (error) {
    console.error('Database article create failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function updateArticleInDb(id: number, input: Partial<ArticleInput>) {
  try {
    const updates: Partial<typeof articles.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (input.title !== undefined) updates.title = input.title.trim().slice(0, 140);
    if (input.category !== undefined) updates.category = input.category.trim().slice(0, 80);
    if (input.level !== undefined) updates.level = input.level;
    if (input.summary !== undefined) updates.summary = input.summary.trim().slice(0, 360);
    if (input.content !== undefined) updates.content = input.content.trim().slice(0, 12000);
    if (input.readingTime !== undefined) {
      updates.readingTime = Math.max(1, Math.min(60, Math.round(input.readingTime)));
    }
    if (input.thumbnail !== undefined) updates.thumbnail = input.thumbnail.trim().slice(0, 300);
    if (input.thumbnailAlt !== undefined) {
      updates.thumbnailAlt = input.thumbnailAlt.trim().slice(0, 200);
    }

    const [updated] = await db
      .update(articles)
      .set(updates)
      .where(eq(articles.id, id))
      .returning();
    return updated || null;
  } catch (error) {
    console.error('Database article update failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function deleteArticleFromDb(id: number) {
  try {
    const [deleted] = await db
      .delete(articles)
      .where(eq(articles.id, id))
      .returning({ id: articles.id });
    return Boolean(deleted);
  } catch (error) {
    console.error('Database article delete failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function deleteArticleBySlugFromDb(slug: string) {
  try {
    const [deleted] = await db
      .delete(articles)
      .where(eq(articles.slug, slug.slice(0, 80)))
      .returning({ id: articles.id });
    return Boolean(deleted);
  } catch (error) {
    console.error('Database article delete by slug failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}
