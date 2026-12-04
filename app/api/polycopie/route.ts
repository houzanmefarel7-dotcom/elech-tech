import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { polycopieUploads } from "@/db/schema";
import { desc } from "drizzle-orm";
import { awardPoints } from "@/lib/server";

export async function GET() {
  const rows = await db.select().from(polycopieUploads).orderBy(desc(polycopieUploads.createdAt)).limit(40);
  return NextResponse.json({ uploads: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { userId, authorName, chapterLabel, pageLabel, note, files } = body;
  if (!Array.isArray(files) || files.length === 0) return NextResponse.json({ error: "Aucun fichier" }, { status: 400 });
  const created: any[] = [];
  for (const f of files.slice(0, 20)) {
    const dataUrl = String(f.dataUrl || "");
    if (!dataUrl.startsWith("data:")) continue;
    if (dataUrl.length > 6_000_000) continue; // ~4,5 Mo max par fichier
    const [row] = await db.insert(polycopieUploads).values({
      userId: userId || null,
      authorName: String(authorName || "Étudiant GEI").slice(0, 80),
      chapterLabel: String(chapterLabel || "Non précisé").slice(0, 120),
      pageLabel: String(pageLabel || "").slice(0, 80),
      note: String(note || "").slice(0, 600),
      fileName: String(f.fileName || "page.jpg").slice(0, 160),
      mimeType: String(f.mimeType || "image/jpeg").slice(0, 60),
      fileSize: Number(f.fileSize || 0),
      dataUrl,
      status: "recu",
    }).returning();
    created.push(row);
  }
  let badges: string[] = [];
  if (userId && created.length) {
    badges = await awardPoints(userId, `Polycopié envoyé (${created.length} page(s)) 📸 Merci !`, 15);
  }
  return NextResponse.json({ ok: true, uploads: created, badges });
}
