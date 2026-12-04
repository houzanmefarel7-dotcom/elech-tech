"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Zap, MessageCircle, Unlock, BookOpen, ArrowLeft } from "lucide-react";
import { CHAPTERS, PACKS } from "@/lib/content";

const DIRECT_LINK = "https://me.fedapay.com/sDtUPIrT";

function Inner() {
  const sp = useSearchParams();
  const [packId, setPackId] = useState("pack34");
  const [user, setUser] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ chapters: string[]; label: string; ref: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const p = sp.get("pack"); if (p && PACKS.some(x => x.id === p)) setPackId(p);
    try { const u = localStorage.getItem("gei_user"); if (u) setUser(JSON.parse(u)); } catch {}
  }, [sp]);

  const txId = sp.get("transaction_id") || sp.get("id") || sp.get("tx") || "";
  const pack = PACKS.find(p => p.id === packId)!;

  async function unlockNow() {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/payments/return", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ packId, userId: user?.id || null, transactionId: txId || undefined }) });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error(d.reason || d.error || "Paiement non confirmé par FedaPay");
      try {
        const raw = localStorage.getItem("gei_app_v1");
        const saved = raw ? JSON.parse(raw) : {};
        const prev: string[] = saved.unlocks?.length ? saved.unlocks : ["ch1", "ch2"];
        saved.unlocks = Array.from(new Set([...prev, ...d.chapters]));
        saved.hasPaid = true;
        localStorage.setItem("gei_app_v1", JSON.stringify(saved));
      } catch {}
      setDone({ chapters: d.chapters, label: d.label, ref: d.ref });
    } catch (e: any) {
      setError(String(e?.message || e) + (txId ? "" : " — reviens depuis ton lien FedaPay (la confirmation vient de FedaPay)."));
    }
    setBusy(false);
  }

  if (done) {
    const chapters = CHAPTERS.filter(c => done.chapters.includes(c.id));
    return (
      <main className="grid min-h-screen place-items-center bg-[#FFFBEB] px-4 py-10 text-stone-900">
        <div className="w-full max-w-lg rounded-[2rem] border-2 border-amber-400 bg-white p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-white"><Check size={40} strokeWidth={3} /></div>
          <p className="mt-4 text-3xl font-extrabold">Merci ! 🎉</p>
          <p className="mt-1 text-stone-500"><strong>{done.label}</strong> — débloqué <strong>pour toujours</strong>.</p>
          <p className="mt-2 font-mono text-xs text-stone-400">Référence : {done.ref}</p>
          <div className="mt-5 space-y-2 text-left">
            {chapters.map(c => (
              <a key={c.id} href="/" className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 transition hover:border-amber-500">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl font-extrabold text-white" style={{ background: c.color }}>{c.num}</span>
                <span className="min-w-0"><span className="block truncate font-extrabold">{c.title}</span><span className="block text-xs text-stone-500">Débloqué ✓ — ouvre le site et commence !</span></span>
              </a>
            ))}
          </div>
          <a href="/" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 py-4 text-lg font-extrabold text-stone-950 hover:bg-amber-400"><BookOpen /> Voir mes chapitres débloqués</a>
          <p className="mt-3 text-xs text-stone-400">Si tu as changé d'appareil : reconnecte-toi avec le même compte Google/Gmail — tes chapitres t'attendent.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#FFFBEB] px-4 py-10 text-stone-900">
      <div className="w-full max-w-lg">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-stone-500 hover:text-stone-800"><ArrowLeft size={16} /> Retour au site</a>
        <div className="mt-4 rounded-[2rem] border border-amber-200 bg-white p-8 shadow-xl">
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700"><Zap size={14} /> Lien de retour — après paiement FedaPay</p>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight">Paiement confirmé ?<br />Vois tes <span className="text-amber-600">2 chapitres</span> débloqués 🔓</h1>
          <p className="mt-2 leading-relaxed text-stone-500">Si tu viens de payer 100 FCFA chez FedaPay, choisis ton pack et confirme : tes chapitres s'ouvrent <strong>pour toujours</strong>.</p>{txId && <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">✓ FedaPay a renvoyé ta transaction — vérification automatique auprès de FedaPay.</p>}

          <p className="mt-5 text-sm font-extrabold">Quel pack as-tu acheté ?</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PACKS.filter(p => p.amount > 0).map(p => (
              <button key={p.id} onClick={() => setPackId(p.id)} className={`rounded-2xl border-2 p-4 text-left transition ${packId === p.id ? "border-amber-500 bg-amber-50" : "border-stone-200 hover:border-amber-300"}`}>
                <span className="block text-sm font-extrabold leading-snug">{p.label}</span>
                <span className="mt-1 block text-2xl font-extrabold">100<span className="text-xs"> FCFA</span></span>
                <span className="mt-0.5 block text-[11px] font-semibold text-stone-400">Déblocage pour toujours</span>
              </button>
            ))}
          </div>

          <button onClick={unlockNow} disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 py-4 text-xl font-extrabold text-stone-950 transition hover:bg-amber-400 disabled:opacity-50">{busy ? "⏳ Déblocage…" : <><Unlock /> Voir mes chapitres débloqués</>}</button>
          {error && <p className="mt-2 text-center text-xs font-semibold text-red-600">{error}</p>}
          <p className="mt-3 text-center text-[11px] leading-relaxed text-stone-400">{txId ? "Vérifié auprès de FedaPay (statut approved) avant déblocage." : "Sur cet appareil seulement, ou sur ton compte si tu es connecté."} {user ? `Connecté en tant que ${user.name}.` : "Non connecté — connecte-toi pour les garder sur ton compte, à vie."}</p>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-stone-900 p-4 text-white">
            <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-amber-400">Pas encore payé ?</p><p className="text-sm opacity-80">Ouvre le lien de paiement FedaPay du créateur.</p></div>
            <a href={DIRECT_LINK} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-stone-950">Payer 100 F</a>
          </div>
          <a href={`https://wa.me/?text=${encodeURIComponent("GEI Expliqué — lien de retour après paiement : " + (typeof window !== "undefined" ? window.location.href : "/paiement-retour"))}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-stone-400 hover:text-stone-600"><MessageCircle size={13} /> M'envoyer ce lien par WhatsApp</a>
        </div>
      </div>
    </main>
  );
}

export default function PaiementRetourPage() {
  return <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#FFFBEB] text-stone-500 font-bold">Chargement…</main>}><Inner /></Suspense>;
}
