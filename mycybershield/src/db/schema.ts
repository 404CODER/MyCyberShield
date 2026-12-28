import { relations } from 'drizzle-orm';
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// Passwords are never stored in PostgreSQL; authentication is handled by Firebase Auth.
export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  role: text('role').notNull().default('citizen'),
  accountStatus: text('account_status').notNull().default('active'),
  xp: integer('xp').notNull().default(0),
  streakDays: integer('streak_days').notNull().default(1),
  quizzesTaken: integer('quizzes_taken').notNull().default(0),
  bestQuizPercent: integer('best_quiz_percent').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const quizResults = pgTable('quiz_results', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => userProfiles.id, { onDelete: 'cascade' })
    .notNull(),
  category: text('category').notNull(),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  percent: integer('percent').notNull(),
  xpEarned: integer('xp_earned').notNull(),
  durationSeconds: integer('duration_seconds').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const learningProgress = pgTable(
  'learning_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => userProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(), // phishing | simulation | app_audit | article | module
    itemId: text('item_id').notNull(),
    moduleName: text('module_name').notNull().default(''),
    completionStatus: text('completion_status').notNull().default('completed'),
    progressPercentage: integer('progress_percentage').notNull().default(100),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('learning_progress_user_item_uidx').on(
      table.userId,
      table.itemType,
      table.itemId
    ),
  ]
);

export const achievements = pgTable(
  'achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => userProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    badgeId: text('badge_id').notNull(),
    achievementName: text('achievement_name').notNull().default(''),
    earnedAt: timestamp('earned_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('achievements_user_badge_uidx').on(table.userId, table.badgeId),
  ]
);

export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  level: text('level').notNull().default('Beginner'),
  summary: text('summary').notNull().default(''),
  content: text('content').notNull(),
  readingTime: integer('reading_time').notNull().default(4),
  thumbnail: text('thumbnail').notNull().default(''),
  thumbnailAlt: text('thumbnail_alt').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const bookmarkedArticles = pgTable(
  'bookmarked_articles',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => userProfiles.id, { onDelete: 'cascade' })
      .notNull(),
    articleId: text('article_id').notNull(),
    title: text('title').notNull().default(''),
    category: text('category').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('bookmarked_articles_user_article_uidx').on(
      table.userId,
      table.articleId
    ),
  ]
);

export const userProfilesRelations = relations(userProfiles, ({ many }) => ({
  quizResults: many(quizResults),
  learningProgress: many(learningProgress),
  achievements: many(achievements),
  bookmarkedArticles: many(bookmarkedArticles),
}));

export const quizResultsRelations = relations(quizResults, ({ one }) => ({
  user: one(userProfiles, {
    fields: [quizResults.userId],
    references: [userProfiles.id],
  }),
}));

export const learningProgressRelations = relations(learningProgress, ({ one }) => ({
  user: one(userProfiles, {
    fields: [learningProgress.userId],
    references: [userProfiles.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(userProfiles, {
    fields: [achievements.userId],
    references: [userProfiles.id],
  }),
}));

export const bookmarkedArticlesRelations = relations(bookmarkedArticles, ({ one }) => ({
  user: one(userProfiles, {
    fields: [bookmarkedArticles.userId],
    references: [userProfiles.id],
  }),
}));
