import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  achievements,
  bookmarkedArticles,
  learningProgress,
  quizResults,
  userProfiles,
} from './schema.ts';

const DB_ERROR_MSG = 'Database operation failed. Please try again shortly.';

export async function getOrCreateUserProfile(
  uid: string,
  email: string,
  fullName?: string
) {
  const cleanName = (fullName || email.split('@')[0] || 'Citizen Learner')
    .trim()
    .slice(0, 80);
  try {
    const existing = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.uid, uid))
      .limit(1);

    if (existing[0]) {
      const updates: Partial<typeof userProfiles.$inferInsert> = {
        email,
        updatedAt: new Date(),
      };
      if (fullName && fullName.trim() && existing[0].fullName === 'Citizen Learner') {
        updates.fullName = cleanName;
      }
      const updated = await db
        .update(userProfiles)
        .set(updates)
        .where(eq(userProfiles.id, existing[0].id))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(userProfiles)
      .values({
        uid,
        fullName: cleanName || 'Citizen Learner',
        email,
        role: 'citizen',
        accountStatus: 'active',
      })
      .onConflictDoUpdate({
        target: userProfiles.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database user profile upsert failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

const BADGE_NAME_MAP: Record<string, string> = {
  cyber_beginner: 'Cyber Beginner',
  phishing_spotter: 'Phishing Spotter',
  scam_detective: 'Scam Detective',
  app_safety_expert: 'App Safety Expert',
  cyber_guardian: 'Cyber Guardian',
  phish_spotter: 'Phish Spotter',
  inbox_sentinel: 'Inbox Sentinel',
  calm_verifier: 'Calm Verifier',
  permission_auditor: 'Permission Auditor',
  knowledge_seeker: 'Knowledge Seeker',
  quiz_challenger: 'Quiz Challenger',
  cyber_ace: 'Cyber Ace',
  shield_veteran: 'Shield Veteran',
};

const MODULE_LABEL_MAP: Record<string, string> = {
  phishing: 'Phishing Awareness',
  simulation: 'Digital Arrest Scam Prevention',
  app_audit: 'Mobile Application Security',
  article: 'Cybersecurity Learning Hub',
  module: 'Core Safety Module',
};

function resolveBadgeName(badgeId: string): string {
  return (
    BADGE_NAME_MAP[badgeId] ||
    badgeId
      .split('_')
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
      .join(' ')
      .trim() ||
    'CyberShield Achievement'
  );
}

async function awardBadgesForUser(userId: number, badgeIds: string[]) {
  const uniqueIds = Array.from(new Set(badgeIds.map((id) => id.trim().slice(0, 80)).filter(Boolean)));
  for (const badgeId of uniqueIds.slice(0, 20)) {
    await db
      .insert(achievements)
      .values({
        userId,
        badgeId,
        achievementName: resolveBadgeName(badgeId),
      })
      .onConflictDoNothing();
  }
}

async function recomputeAndAwardServerBadges(userId: number) {
  const [profileRows, quizzes, progress] = await Promise.all([
    db.select().from(userProfiles).where(eq(userProfiles.id, userId)).limit(1),
    db
      .select({ category: quizResults.category, percent: quizResults.percent })
      .from(quizResults)
      .where(eq(quizResults.userId, userId)),
    db
      .select({ itemType: learningProgress.itemType, itemId: learningProgress.itemId })
      .from(learningProgress)
      .where(eq(learningProgress.userId, userId)),
  ]);
  const prof = profileRows[0];
  if (!prof) return;

  const phishingCount = progress.filter((p) => p.itemType === 'phishing').length;
  const simCount = progress.filter((p) => p.itemType === 'simulation').length;
  const appAuditCount = progress.filter((p) => p.itemType === 'app_audit').length;
  const articleCount = progress.filter((p) => p.itemType === 'article').length;
  const scoredHighIn = (cat: string) => quizzes.some((q) => q.category === cat && q.percent >= 70);

  const earned: string[] = [];
  if (prof.quizzesTaken >= 1 || quizzes.length >= 1) {
    earned.push('cyber_beginner', 'quiz_challenger');
  }
  if (phishingCount >= 1 || scoredHighIn('phishing')) earned.push('phishing_spotter');
  if (phishingCount >= 1) earned.push('phish_spotter');
  if (phishingCount >= 3) earned.push('inbox_sentinel');
  if (simCount >= 1 || scoredHighIn('digital_arrest')) earned.push('scam_detective');
  if (simCount >= 1) earned.push('calm_verifier');
  if (appAuditCount >= 2 || scoredHighIn('malicious_apps')) earned.push('app_safety_expert');
  if (appAuditCount >= 2) earned.push('permission_auditor');
  if (articleCount >= 3) earned.push('knowledge_seeker');
  if (prof.bestQuizPercent >= 80) earned.push('cyber_ace');
  if (prof.xp >= 500 || (prof.quizzesTaken >= 3 && prof.bestQuizPercent >= 80)) {
    earned.push('cyber_guardian');
  }
  if (prof.xp >= 500) earned.push('shield_veteran');

  if (earned.length > 0) {
    await awardBadgesForUser(userId, earned);
  }
}

export async function getAccountBundleForUid(
  uid: string,
  email: string,
  fullName?: string
) {
  try {
    const profile = await getOrCreateUserProfile(uid, email, fullName);
    const [quizzes, progress, badges, bookmarks] = await Promise.all([
      db
        .select({
          id: quizResults.id,
          category: quizResults.category,
          score: quizResults.score,
          total: quizResults.total,
          percent: quizResults.percent,
          xpEarned: quizResults.xpEarned,
          durationSeconds: quizResults.durationSeconds,
          createdAt: quizResults.createdAt,
        })
        .from(quizResults)
        .where(eq(quizResults.userId, profile.id))
        .orderBy(desc(quizResults.createdAt))
        .limit(30),
      db
        .select({
          id: learningProgress.id,
          itemType: learningProgress.itemType,
          itemId: learningProgress.itemId,
          moduleName: learningProgress.moduleName,
          completionStatus: learningProgress.completionStatus,
          progressPercentage: learningProgress.progressPercentage,
          completedAt: learningProgress.completedAt,
          updatedAt: learningProgress.updatedAt,
        })
        .from(learningProgress)
        .where(eq(learningProgress.userId, profile.id)),
      db
        .select({
          id: achievements.id,
          badgeId: achievements.badgeId,
          achievementName: achievements.achievementName,
          earnedAt: achievements.earnedAt,
        })
        .from(achievements)
        .where(eq(achievements.userId, profile.id)),
      db
        .select({
          id: bookmarkedArticles.id,
          articleId: bookmarkedArticles.articleId,
          title: bookmarkedArticles.title,
          category: bookmarkedArticles.category,
          createdAt: bookmarkedArticles.createdAt,
        })
        .from(bookmarkedArticles)
        .where(eq(bookmarkedArticles.userId, profile.id))
        .orderBy(desc(bookmarkedArticles.createdAt)),
    ]);

    return {
      profile: {
        uid: profile.uid,
        fullName: profile.fullName,
        email: profile.email,
        role: profile.role === 'admin' ? 'admin' : 'citizen',
        accountStatus:
          profile.accountStatus === 'suspended' ? 'suspended' : 'active',
        xp: profile.xp,
        streakDays: profile.streakDays,
        quizzesTaken: profile.quizzesTaken,
        bestQuizPercent: profile.bestQuizPercent,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      },
      quizResults: quizzes,
      learningProgress: progress,
      achievements: badges.map((b) => ({
        ...b,
        achievementName: b.achievementName || resolveBadgeName(b.badgeId),
      })),
      bookmarkedArticles: bookmarks,
    };
  } catch (error) {
    console.error('Database account bundle read failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function updateUserFullName(uid: string, fullName: string) {
  const cleanName = fullName.trim().slice(0, 80);
  try {
    const updated = await db
      .update(userProfiles)
      .set({ fullName: cleanName, updatedAt: new Date() })
      .where(eq(userProfiles.uid, uid))
      .returning({
        uid: userProfiles.uid,
        fullName: userProfiles.fullName,
        email: userProfiles.email,
        role: userProfiles.role,
        accountStatus: userProfiles.accountStatus,
        updatedAt: userProfiles.updatedAt,
      });
    return updated[0] || null;
  } catch (error) {
    console.error('Database profile update failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function recordQuizResultForUid(
  uid: string,
  email: string,
  payload: {
    category: string;
    score: number;
    total: number;
    percent?: number;
    xpEarned: number;
    durationSeconds: number;
    unlockedBadges?: string[];
  }
) {
  try {
    const profile = await getOrCreateUserProfile(uid, email);
    const safeTotal = Math.max(1, Math.min(50, Math.round(payload.total)));
    const safeScore = Math.max(0, Math.min(safeTotal, Math.round(payload.score)));
    const computedPercent = Math.round((safeScore / safeTotal) * 100);
    const safeXp = Math.max(0, Math.min(2000, Math.round(payload.xpEarned)));
    const safeDuration = Math.max(0, Math.min(7200, Math.round(payload.durationSeconds)));

    const [inserted] = await db
      .insert(quizResults)
      .values({
        userId: profile.id,
        category: payload.category,
        score: safeScore,
        total: safeTotal,
        percent: computedPercent,
        xpEarned: safeXp,
        durationSeconds: safeDuration,
      })
      .returning();

    await db
      .update(userProfiles)
      .set({
        xp: Math.min(1000000, profile.xp + safeXp),
        quizzesTaken: Math.min(10000, profile.quizzesTaken + 1),
        bestQuizPercent: Math.max(profile.bestQuizPercent, computedPercent),
        streakDays: Math.max(1, profile.streakDays),
        updatedAt: new Date(),
      })
      .where(eq(userProfiles.id, profile.id));

    if (Array.isArray(payload.unlockedBadges) && payload.unlockedBadges.length > 0) {
      await awardBadgesForUser(profile.id, payload.unlockedBadges);
    }
    await recomputeAndAwardServerBadges(profile.id);

    return inserted;
  } catch (error) {
    console.error('Database quiz result save failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function recordLearningProgressForUid(
  uid: string,
  email: string,
  payload: {
    itemType: string;
    itemId: string;
    moduleName?: string;
    completionStatus?: 'not_started' | 'in_progress' | 'completed';
    progressPercentage?: number;
    xpEarned?: number;
    unlockedBadges?: string[];
  }
) {
  try {
    const profile = await getOrCreateUserProfile(uid, email);
    const safeItemId = payload.itemId.slice(0, 80);
    const moduleName = (payload.moduleName || MODULE_LABEL_MAP[payload.itemType] || payload.itemType)
      .trim()
      .slice(0, 120);
    const progressPct = Math.max(
      0,
      Math.min(100, Math.round(payload.progressPercentage ?? 100))
    );
    const completionStatus =
      payload.completionStatus || (progressPct >= 100 ? 'completed' : 'in_progress');

    await db
      .insert(learningProgress)
      .values({
        userId: profile.id,
        itemType: payload.itemType,
        itemId: safeItemId,
        moduleName,
        completionStatus,
        progressPercentage: progressPct,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [
          learningProgress.userId,
          learningProgress.itemType,
          learningProgress.itemId,
        ],
        set: {
          moduleName,
          completionStatus,
          progressPercentage: progressPct,
          updatedAt: new Date(),
        },
      });

    if (payload.xpEarned && payload.xpEarned > 0) {
      await db
        .update(userProfiles)
        .set({
          xp: Math.min(1000000, profile.xp + Math.round(payload.xpEarned)),
          updatedAt: new Date(),
        })
        .where(eq(userProfiles.id, profile.id));
    }

    if (Array.isArray(payload.unlockedBadges) && payload.unlockedBadges.length > 0) {
      await awardBadgesForUser(profile.id, payload.unlockedBadges);
    }
    await recomputeAndAwardServerBadges(profile.id);

    return { ok: true };
  } catch (error) {
    console.error('Database learning progress save failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function addBookmarkForUid(
  uid: string,
  email: string,
  payload: { articleId: string; title: string; category: string }
) {
  try {
    const profile = await getOrCreateUserProfile(uid, email);
    const [row] = await db
      .insert(bookmarkedArticles)
      .values({
        userId: profile.id,
        articleId: payload.articleId.slice(0, 80),
        title: payload.title.trim().slice(0, 140),
        category: payload.category.trim().slice(0, 80),
      })
      .onConflictDoUpdate({
        target: [bookmarkedArticles.userId, bookmarkedArticles.articleId],
        set: {
          title: payload.title.trim().slice(0, 140),
          category: payload.category.trim().slice(0, 80),
        },
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database bookmark save failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function removeBookmarkForUid(uid: string, articleId: string) {
  try {
    const [profile] = await db
      .select({ id: userProfiles.id })
      .from(userProfiles)
      .where(eq(userProfiles.uid, uid))
      .limit(1);
    if (!profile) return { ok: true };

    await db
      .delete(bookmarkedArticles)
      .where(
        and(
          eq(bookmarkedArticles.userId, profile.id),
          eq(bookmarkedArticles.articleId, articleId.slice(0, 80))
        )
      );
    return { ok: true };
  } catch (error) {
    console.error('Database bookmark delete failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function getUserRoleByUid(uid: string): Promise<string | null> {
  try {
    const [row] = await db
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.uid, uid))
      .limit(1);
    return row?.role ?? null;
  } catch (error) {
    console.error('Database role lookup failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}

export async function listProfilesForAdminSql() {
  try {
    return await db
      .select({
        uid: userProfiles.uid,
        fullName: userProfiles.fullName,
        email: userProfiles.email,
        role: userProfiles.role,
        accountStatus: userProfiles.accountStatus,
        xp: userProfiles.xp,
        streakDays: userProfiles.streakDays,
        quizzesTaken: userProfiles.quizzesTaken,
        bestQuizPercent: userProfiles.bestQuizPercent,
        createdAt: userProfiles.createdAt,
        updatedAt: userProfiles.updatedAt,
      })
      .from(userProfiles)
      .orderBy(desc(userProfiles.updatedAt))
      .limit(200);
  } catch (error) {
    console.error('Database admin profiles list failed:', error);
    throw new Error(DB_ERROR_MSG, { cause: error });
  }
}
