import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { teachPosts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { awardPoints } from "@/lib/server";

export async function GET() {
  const rows = await db.select().from(teachPosts).orderBy(desc(teachPosts.createdAt)).limit(60);
  return NextResponse.json({ posts: rows });
}
export async function POST(req: NextRequest) {
  const { userId, authorName, chapterId, notionId, title, content } = await req.json();
  const len = String(content || "").length;
  const pts = len >= 300 ? 50 : len >= 150 ? 35 : len >= 60 ? 20 : 10;
  const [post] = await db.insert(teachPosts).values({ userId: userId || null, authorName: authorName || "Étudiant GEI", chapterId, notionId, title: title || "Mon explication", content: String(content).slice(0, 2000), pointsAwarded: pts }).returning();
  let badges: string[] = [];
  if (userId) badges = await awardPoints(userId, `« Deviens le prof » : explication publiée (+${pts} pts)`, pts, chapterId);
  return NextResponse.json({ ok: true, post, badges });
}
export async function PATCH(req: NextRequest) {
  const { id } = await req.json();
  const rows = await db.select().from(teachPosts).where(eq(teachPosts.id, id));
  if (!rows[0]) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  const [post] = await db.update(teachPosts).set({ likes: rows[0].likes + 1 }).where(eq(teachPosts.id, id)).returning();
  return NextResponse.json({ ok: true, post });
}
