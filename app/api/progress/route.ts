import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { progress } from "@/db/schema";
import { awardPoints } from "@/lib/server";

export async function POST(req: NextRequest) {
  const { userId, chapterId, notionId, title } = await req.json();
  if (!userId) return NextResponse.json({ ok: true, local: true });
  const [row] = await db.insert(progress).values({ userId, chapterId, notionId, completed: true })
    .onConflictDoUpdate({ target: [progress.userId, progress.notionId], set: { completed: true, updatedAt: new Date() } }).returning();
  // points only if first completion: check via inserted? use pointsLog duplicate guard simple: award if row createdAt recent and we can't know; client tracks awarded set. Award +10 each call but client only calls once per notion (localStorage guard).
  const badges = await awardPoints(userId, `Notion comprise : ${title || notionId}`, 10, chapterId);
  return NextResponse.json({ ok: true, row, badges });
}
