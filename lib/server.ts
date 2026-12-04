import { db } from "@/db";
import { users, pointsLog, userBadges, quizAttempts, progress, teachPosts, payments } from "@/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { BADGES } from "@/lib/content";

export async function awardPoints(userId: string, reason: string, pts: number, chapterId?: string, quizId?: string) {
  if (!userId || pts <= 0) return [];
  await db.insert(pointsLog).values({ userId, reason, points: pts, chapterId: chapterId || null, quizId: quizId || null });
  await db.update(users).set({ points: sql`${users.points} + ${pts}` }).where(eq(users.id, userId));
  return checkBadges(userId);
}

export async function checkBadges(userId: string) {
  const [u] = await db.select().from(users).where(eq(users.id, userId));
  if (!u) return [] as string[];
  const attempts = await db.select().from(quizAttempts).where(eq(quizAttempts.userId, userId));
  const prog = await db.select().from(progress).where(and(eq(progress.userId, userId), eq(progress.completed, true)));
  const teach = await db.select().from(teachPosts).where(eq(teachPosts.userId, userId));
  const pays = await db.select().from(payments).where(eq(payments.userId, userId));
  const logs = await db.select().from(pointsLog).where(eq(pointsLog.userId, userId));
  const earned: string[] = [];
  const has = (id: string) => logs.some(l => l.reason.includes("__badge_" + id)) || earned.includes(id);
  const give = async (id: string) => { if (!has(id)) { earned.push(id); await db.insert(userBadges).values({ userId, badgeId: id }).onConflictDoNothing(); } };
  if (u.provider === "google") await give("bienvenue");
  if (attempts.some(a => a.chapterId === "ch1" && a.total > 0 && a.score / a.total >= 0.8)) await give("ohm");
  if (attempts.some(a => a.chapterId === "ch2" && a.total > 0 && a.score / a.total >= 0.8)) await give("kirchhoff");
  if (attempts.some(a => a.total > 0 && a.score === a.total)) await give("sans-faute");
  if (attempts.length >= 3) await give("courageux");
  if (prog.length >= 5) await give("serieuse");
  if (teach.length >= 1) await give("prof-herbe");
  if (teach.length >= 3) await give("vrai-prof");
  if (pays.some(p => p.status === "success")) await give("debloqueur");
  if (attempts.some(a => a.kind === "exam" && a.total > 0 && a.score / a.total >= 0.6)) await give("examen-ok");
  return earned.map(id => BADGES.find(b => b.id === id)?.name || id);
}

export async function ensureSeed() {
  const existing = await db.select({ id: users.id }).from(users).limit(1);
  if (existing.length) return;
  const seeds = [
    ["Aïcha M.", 1240, 6], ["Kossi D.", 1085, 6], ["Prisca A.", 960, 5], ["Jean-Marc T.", 880, 5],
    ["Larissa B.", 845, 6], ["Emmanuel K.", 720, 5], ["Divine S.", 660, 5], ["Olivier H.", 540, 4],
    ["Maëva R.", 430, 4], ["Steve O.", 310, 3], ["Nadine F.", 180, 2],
  ] as const;
  const reasons = ["Quiz du Chapitre 1 réussi (5/5)", "Notion comprise : Loi d'Ohm", "Quiz du Chapitre 2 réussi (4/5)", "Notion comprise : Kirchhoff", "Examen blanc terminé (14/20)", "Explication « Deviens le prof » publiée", "Notion comprise : Condensateur", "Quiz du Chapitre 3 réussi (4/5)"];
  for (let i = 0; i < seeds.length; i++) {
    const [name, total, nch] = seeds[i];
    const email = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "") + "@gmail.com";
    const [u] = await db.insert(users).values({ email, name, provider: "google", points: 0, isSeed: true }).returning();
    let remaining = total;
    for (let j = 0; j < 8 && remaining > 0; j++) {
      const pts = j === 7 ? remaining : Math.min(remaining, Math.round(total / 8 * (0.7 + ((i + j) % 5) * 0.15)));
      const ch = `ch${(j % Math.max(1, nch)) + 1}`;
      await db.insert(pointsLog).values({ userId: u.id, reason: reasons[(i + j) % reasons.length], points: pts, chapterId: ch, quizId: j % 2 ? `${ch}-quiz` : null });
      remaining -= pts;
    }
    if (remaining > 0) await db.insert(pointsLog).values({ userId: u.id, reason: "Notions comprises & fiches relues", points: remaining, chapterId: "ch1" });
    await db.update(users).set({ points: total }).where(eq(users.id, u.id));
    // quiz attempts for per-quiz leaderboard
    for (let c = 1; c <= nch; c++) {
      const score = 3 + ((i + c) % 3); // 3-5
      await db.insert(quizAttempts).values({ userId: u.id, chapterId: `ch${c}`, kind: "chapter", score, total: 5, details: [] });
    }
    await db.insert(userBadges).values({ userId: u.id, badgeId: "bienvenue" }).onConflictDoNothing();
  }
}
