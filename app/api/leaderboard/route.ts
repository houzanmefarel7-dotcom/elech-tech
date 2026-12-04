import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, pointsLog, quizAttempts, userBadges } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { ensureSeed } from "@/lib/server";
import { BADGES } from "@/lib/content";

export async function GET(req: NextRequest) {
  await ensureSeed();
  const scope = req.nextUrl.searchParams.get("scope") || "general"; // general | chapter | quiz
  const chapterId = req.nextUrl.searchParams.get("chapterId") || "ch1";
  const detailUserId = req.nextUrl.searchParams.get("detailUserId");

  const allUsers = await db.select().from(users);
  let ranked: { user: typeof allUsers[number]; points: number }[] = [];

  if (scope === "general") {
    ranked = allUsers.map(user => ({ user, points: user.points })).sort((a, b) => b.points - a.points);
  } else if (scope === "chapter") {
    const rows = await db.select({ userId: pointsLog.userId, pts: sql<number>`coalesce(sum(${pointsLog.points}),0)` }).from(pointsLog).where(eq(pointsLog.chapterId, chapterId)).groupBy(pointsLog.userId);
    const map = new Map(rows.map(r => [r.userId, Number(r.pts)]));
    ranked = allUsers.map(user => ({ user, points: map.get(user.id) || 0 })).sort((a, b) => b.points - a.points);
  } else {
    // par quiz : somme des points gagnés dans les quiz du chapitre (logs avec quizId) sinon attempts score*10
    const rows = await db.select().from(quizAttempts).where(eq(quizAttempts.chapterId, chapterId));
    const map = new Map<string, number>();
    rows.forEach(r => map.set(r.userId, (map.get(r.userId) || 0) + r.score * 10));
    ranked = allUsers.map(user => ({ user, points: map.get(user.id) || 0 })).sort((a, b) => b.points - a.points);
  }

  const out = await Promise.all(ranked.slice(0, 30).map(async (r, i) => {
    const badges = await db.select().from(userBadges).where(eq(userBadges.userId, r.user.id));
    const attempts = await db.select().from(quizAttempts).where(eq(quizAttempts.userId, r.user.id));
    const best = attempts.length ? Math.max(...attempts.map(a => a.total ? a.score / a.total : 0)) : 0;
    return { rank: i + 1, id: r.user.id, name: r.user.name, email: r.user.email, points: r.points, isSeed: r.user.isSeed, badges: badges.map(b => BADGES.find(x => x.id === b.badgeId)?.icon || "⭐"), quizzes: attempts.length, bestPct: Math.round(best * 100) };
  }));

  let detail = null;
  if (detailUserId) {
    const logs = await db.select().from(pointsLog).where(eq(pointsLog.userId, detailUserId)).orderBy(desc(pointsLog.createdAt)).limit(50);
    detail = logs;
  }
  return NextResponse.json({ ranked: out, detail, scope, chapterId, updatedAt: new Date().toISOString() });
}
