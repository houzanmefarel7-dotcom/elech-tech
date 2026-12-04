import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { awardPoints, ensureSeed } from "@/lib/server";

export async function POST(req: NextRequest) {
  await ensureSeed();
  const { name, email } = await req.json();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanName = String(name || "Étudiant GEI").trim();
  if (!cleanEmail.includes("@")) return NextResponse.json({ error: "Email invalide" }, { status: 400 });
  const existing = await db.select().from(users).where(eq(users.email, cleanEmail));
  if (existing[0]) return NextResponse.json({ user: existing[0], isNew: false });
  const [user] = await db.insert(users).values({ email: cleanEmail, name: cleanName, provider: "google", points: 0 }).returning();
  const badges = await awardPoints(user.id, "Bienvenue sur GEI Expliqué 👋", 20);
  const [fresh] = await db.select().from(users).where(eq(users.id, user.id));
  return NextResponse.json({ user: fresh, isNew: true, badges });
}
export async function GET() { await ensureSeed(); const all = await db.select().from(users).limit(50); return NextResponse.json({ users: all }); }
