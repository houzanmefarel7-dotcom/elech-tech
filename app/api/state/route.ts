import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, progress, quizAttempts, pointsLog, payments, unlocks, questions, teachPosts, userBadges } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { ensureSeed } from "@/lib/server";

export async function GET(req: NextRequest) {
  await ensureSeed();
  const userId = req.nextUrl.searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId requis" }, { status: 400 });
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });
  const [prog, attempts, logs, pays, unl, qs, teach, badges] = await Promise.all([
    db.select().from(progress).where(eq(progress.userId, userId)),
    db.select().from(quizAttempts).where(eq(quizAttempts.userId, userId)).orderBy(desc(quizAttempts.createdAt)),
    db.select().from(pointsLog).where(eq(pointsLog.userId, userId)).orderBy(desc(pointsLog.createdAt)).limit(100),
    db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.createdAt)),
    db.select().from(unlocks).where(eq(unlocks.userId, userId)),
    db.select().from(questions).orderBy(desc(questions.createdAt)).limit(80),
    db.select().from(teachPosts).orderBy(desc(teachPosts.createdAt)).limit(50),
    db.select().from(userBadges).where(eq(userBadges.userId, userId)),
  ]);
  return NextResponse.json({ user, progress: prog, quizAttempts: attempts, pointsLog: logs, payments: pays, unlocks: unl.map(u => u.chapterId), questions: qs, teachPosts: teach, badges: badges.map(b => b.badgeId) });
}
