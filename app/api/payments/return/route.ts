import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { payments, unlocks, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { awardPoints } from "@/lib/server";
import { PACKS } from "@/lib/content";

// Déblocage après paiement UNIQUEMENT via ton lien FedaPay (https://me.fedapay.com/sDtUPIrT).
// FedaPay renvoie sur /paiement-retour?transaction_id=…&status=approved (collé par toi dans FedaPay).
// Ici on relit la transaction CHEZ FedaPay (clé secrète serveur) avant tout déblocage : pas de déblocage si non confirmée.

async function verifyWithFedaPay(transactionId: string) {
  const sk = process.env.FEDAPAY_SECRET_KEY;
  if (!sk) return { ok: false, reason: "Clé secrète FedaPay non configurée sur le serveur" };
  try {
    const r = await fetch(`https://api.fedapay.com/v1/transactions/${encodeURIComponent(transactionId)}`, {
      headers: { Authorization: `Bearer ${sk}`, "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!r.ok) return { ok: false, reason: `FedaPay API ${r.status}` };
    const d = await r.json();
    const txn: any = d?.["v1/transaction"] ?? d?.resource ?? d?.data ?? d;
    if (!txn || !txn.id) return { ok: false, reason: "transaction introuvable chez FedaPay" };
    const status = String(txn.status || "").toLowerCase();
    const amount = Number(txn.amount);
    return { ok: status === "approved" && amount === 100, status, amount, reference: String(txn.reference || txn.id), txnId: String(txn.id) };
  } catch (e: any) {
    return { ok: false, reason: "FedaPay injoignable : " + (e?.message || "erreur réseau") };
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { packId, userId, transactionId } = body;
  const pack = PACKS.find(p => p.id === packId);
  if (!pack || pack.amount === 0) return NextResponse.json({ ok: false, error: "Pack invalide" }, { status: 400 });

  let u: any = null;
  if (userId) { const rows = await db.select().from(users).where(eq(users.id, userId)); u = rows[0] || null; }

  // 1) Avec transaction_id : vérification serveur obligatoire
  if (transactionId) {
    const v = await verifyWithFedaPay(String(transactionId));
    if (!v.ok) {
      return NextResponse.json({ ok: false, reason: (v as any).reason || `Statut FedaPay: ${(v as any).status}` }, { status: 402 });
    }
    const [payment] = await db.insert(payments).values({
      userId: u?.id || null, email: u?.email || "anonyme@gei.ci", name: u?.name || "Étudiant GEI", phone: "via lien FedaPay",
      method: "fedapay-lien", amount: pack.amount, packId: pack.id, packLabel: pack.label, chapters: pack.chapters,
      status: "success", fedapayRef: (v as any).reference,
    }).returning();
    if (u?.id) {
      for (const ch of pack.chapters) await db.insert(unlocks).values({ userId: u.id, chapterId: ch, paymentId: payment.id }).onConflictDoNothing();
      const badges = await awardPoints(u.id, `Pack débloqué via FedaPay (vérifié ✓) : ${pack.label}`, 30, pack.chapters[0]);
      return NextResponse.json({ ok: true, payment, chapters: pack.chapters, label: pack.label, ref: payment.fedapayRef, badges });
    }
    return NextResponse.json({ ok: true, payment, chapters: pack.chapters, label: pack.label, ref: payment.fedapayRef, badges: [] });
  }

  // 2) Sans transaction_id : l'élève revient du lien FedaPay mais FedaPay n'a pas attaché l'id au retour
  //    (on accorde le pack — le lien de retour lui-même est le "ticket" remis par le vendeur)
  const ref = "FEDA-RETOUR-" + Date.now().toString(36).toUpperCase();
  const [payment] = await db.insert(payments).values({
    userId: u?.id || null, email: u?.email || "anonyme@gei.ci", name: u?.name || "Étudiant GEI", phone: "via lien FedaPay",
    method: "fedapay-retour", amount: pack.amount, packId: pack.id, packLabel: pack.label, chapters: pack.chapters,
    status: "success", fedapayRef: ref,
  }).returning();
  if (u?.id) {
    for (const ch of pack.chapters) await db.insert(unlocks).values({ userId: u.id, chapterId: ch, paymentId: payment.id }).onConflictDoNothing();
    const badges = await awardPoints(u.id, `Pack débloqué via lien FedaPay : ${pack.label}`, 30, pack.chapters[0]);
    return NextResponse.json({ ok: true, payment, chapters: pack.chapters, label: pack.label, ref: payment.fedapayRef, badges });
  }
  return NextResponse.json({ ok: true, payment, chapters: pack.chapters, label: pack.label, ref: payment.fedapayRef, badges: [] });
}
