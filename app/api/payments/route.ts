import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { payments, unlocks } from "@/db/schema";
import { awardPoints } from "@/lib/server";
import { PACKS } from "@/lib/content";

// FedaPay PRODUCTION :
// - Clé publique (pk_live_…) lue par le NAVIGATEUR (checkout.js) — safe.
// - Clé secrète (sk_live_…) : JAMAIS envoyée au client ; sert ici au serveur pour RELIRE la transaction chez FedaPay
//   AVANT tout déblocage. Le client n'a plus le dernier mot.
const DIRECT_LINK = "https://me.fedapay.com/sDtUPIrT";

export async function GET() {
  const pk = process.env.FEDAPAY_PUBLIC_KEY || null;
  const hasSecret = !!process.env.FEDAPAY_SECRET_KEY;
  return NextResponse.json({ paymentsLive: !!pk, hasSecret, publicKey: pk, mode: pk ? "live" : "demo", amount: 100, currency: "XOF", directLink: DIRECT_LINK });
}

async function verifyWithFedaPay(transactionId: string) {
  const sk = process.env.FEDAPAY_SECRET_KEY!;
  const r = await fetch(`https://api.fedapay.com/v1/transactions/${encodeURIComponent(transactionId)}`, {
    headers: { Authorization: `Bearer ${sk}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!r.ok) return { ok: false, reason: `FedaPay API ${r.status}` };
  const d = await r.json();
  const txn: any = d?.["v1/transaction"] ?? d?.resource ?? d?.data ?? d;
  if (!txn || !txn.id) return { ok: false, reason: "transaction introuvable" };
  const status = String(txn.status || "").toLowerCase();
  const amount = Number(txn.amount);
  const iso = txn?.currency?.iso || txn?.currency_id || "XOF";
  return { ok: status === "approved" && amount === 100, status, amount, iso, reference: txn.reference || txn.id, packId: txn?.custom_metadata?.packId ?? null, txnId: String(txn.id) };
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { userId, email, name, phone, method, packId, transactionId, fedapayStatus, fedapayRef } = body;
  const pack = PACKS.find(p => p.id === packId);
  if (!pack) return NextResponse.json({ error: "Pack introuvable" }, { status: 400 });
  const live = !!process.env.FEDAPAY_PUBLIC_KEY;
  const secretMode = !!process.env.FEDAPAY_SECRET_KEY && !!transactionId;

  let status = "success";
  let ref = fedapayRef ? String(fedapayRef).slice(0, 60) : "FEDA-" + Date.now().toString(36).toUpperCase();

  if (secretMode) {
    const v = await verifyWithFedaPay(String(transactionId));
    if (!v.ok) {
      try {
        await db.insert(payments).values({
          userId: userId || null, email: email || "invite@gei.ci", name: name || "Étudiant GEI", phone: phone || "",
          method: String(method || "mtn"), amount: pack.amount, packId: pack.id, packLabel: pack.label, chapters: pack.chapters,
          status: v.status || "declined", fedapayRef: String((v as any).reference ?? ref),
        });
      } catch { /* userId invalide ou DB : on n'enregistre pas la tentative refusée */ }
      return NextResponse.json({ ok: false, reason: (v as any).reason || `Statut FedaPay: ${v.status || "refusé"}`, mode: "live" }, { status: 402 });
    }
    status = "success";
    ref = String((v as any).reference);
    if (v.packId && v.packId !== pack.id) return NextResponse.json({ ok: false, reason: "Pack ne correspond pas à la transaction", mode: "live" }, { status: 402 });
  } else if (live && fedapayStatus && !process.env.FEDAPAY_SECRET_KEY) {
    // Clé secrète configurée : SEULE la vérification serveur FedaPay autorise le déblocage.
    if (fedapayStatus !== "approved") status = String(fedapayStatus).slice(0, 20);
  } else if (process.env.FEDAPAY_SECRET_KEY && !secretMode) {
    return NextResponse.json({ ok: false, reason: "transactionId obligatoire (vérification serveur)", mode: "live" }, { status: 400 });
  }

  const ok = status === "success";
  const [payment] = await db.insert(payments).values({
    userId: userId || null, email: email || "invite@gei.ci", name: name || "Étudiant GEI", phone: phone || "",
    method: String(method || "mtn"), amount: pack.amount, packId: pack.id, packLabel: pack.label, chapters: pack.chapters,
    status: ok ? "success" : status, fedapayRef: ref,
  }).returning();
  if (!ok) return NextResponse.json({ ok: false, payment, mode: live ? "live" : "demo", reason: status }, { status: 402 });
  if (userId) {
    for (const ch of pack.chapters) await db.insert(unlocks).values({ userId, chapterId: ch, paymentId: payment.id }).onConflictDoNothing();
    const badges = await awardPoints(userId, `Pack débloqué via FedaPay (vérifié serveur ✓) : ${pack.label}`, 30, pack.chapters[0]);
    return NextResponse.json({ ok: true, payment, badges, mode: "live" });
  }
  return NextResponse.json({ ok: true, payment, badges: [], mode: live ? "live" : "demo" });
}
