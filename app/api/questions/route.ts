import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { questions } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { awardPoints } from "@/lib/server";

export async function GET(req: NextRequest) {
  const chapterId = req.nextUrl.searchParams.get("chapterId");
  const rows = chapterId ? await db.select().from(questions).where(eq(questions.chapterId, chapterId)).orderBy(desc(questions.createdAt)).limit(50)
    : await db.select().from(questions).orderBy(desc(questions.createdAt)).limit(50);
  return NextResponse.json({ questions: rows });
}
export async function POST(req: NextRequest) {
  const { userId, name, chapterId, text, viaVocal } = await req.json();
  if (!text?.trim()) return NextResponse.json({ error: "Question vide" }, { status: 400 });
  const [q] = await db.insert(questions).values({ userId: userId || null, name: name || "Étudiant GEI", chapterId, text: String(text).slice(0, 1000), viaVocal: !!viaVocal }).returning();
  let badges: string[] = [];
  if (userId) badges = await awardPoints(userId, `Question posée${viaVocal ? " en vocal 🎤" : ""} (Chapitre ${chapterId})`, 5, chapterId);
  return NextResponse.json({ ok: true, question: q, badges });
}
