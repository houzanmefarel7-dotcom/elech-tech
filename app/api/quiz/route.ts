import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { quizAttempts } from "@/db/schema";
import { awardPoints } from "@/lib/server";

export async function POST(req: NextRequest) {
  const { userId, chapterId, kind, score, total, details } = await req.json();
  if (!userId) return NextResponse.json({ ok: true, local: true });
  const [attempt] = await db.insert(quizAttempts).values({ userId, chapterId, kind: kind || "chapter", score, total, details: details || [] }).returning();
  const pts = kind === "exam" ? score * 10 : score * 10;
  const label = kind === "exam" ? `Examen blanc terminé (${score}/${total})` : `Quiz ${chapterId} réussi (${score}/${total})`;
  const badges = await awardPoints(userId, label, pts, chapterId, `${chapterId}-quiz`);
  return NextResponse.json({ ok: true, attempt, pointsAwarded: pts, badges });
}
