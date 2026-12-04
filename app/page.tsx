"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Moon, Sun, Wifi, WifiOff, Mic, Send, Lock, Trophy, Zap, BookOpen, FileText, PenLine, GraduationCap, Target, ChevronDown, ArrowLeft, Clock, X, CreditCard, Smartphone, Volume2, Award, Flame, RefreshCw, Check, Star, MessageCircle, Sparkles, User, Crown, Heart, Play, RotateCcw, ShieldCheck, Timer, TrendingDown, Lightbulb, Calculator, Camera, Upload } from "lucide-react";
import Diagram from "@/components/Diagrams";
import V from "@/components/Vect";
import { CHAPTERS, PACKS, BADGES, ALL_NOTIONS, EXAM_POOL, packForChapter, type Chapter, type QuizQ } from "@/lib/content";

/* ---------- helpers ---------- */
const wa = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
function speak(text: string) {
  try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "fr-FR"; u.rate = 0.95; window.speechSynthesis.speak(u); } catch {}
}
function startListening(onText: (t: string) => void, onEnd?: () => void) {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) { alert("La dictée vocale n'est pas supportée par ce navigateur. Utilise Chrome, ou écris ta question."); onEnd?.(); return null; }
  const r = new SR(); r.lang = "fr-FR"; r.interimResults = false; r.maxAlternatives = 1;
  r.onresult = (e: any) => onText(e.results[0][0].transcript);
  r.onerror = () => onEnd?.(); r.onend = () => onEnd?.(); r.start(); return r;
}
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
/** Lit une photo de page et la compresse (max 1400px) pour un envoi léger et net. PDF : lecture directe (< ~4 Mo). */
async function fileToPolycopie(file: File): Promise<{ fileName: string; mimeType: string; fileSize: number; dataUrl: string }> {
  if (file.type === "application/pdf") {
    const dataUrl = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
    return { fileName: file.name, mimeType: file.type, fileSize: file.size, dataUrl };
  }
  const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const max = 1400; const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  const dataUrl = c.toDataURL("image/jpeg", 0.82);
  return { fileName: file.name, mimeType: "image/jpeg", fileSize: Math.round(dataUrl.length * 0.75), dataUrl };
}
const initials = (n: string) => n.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

type LogEntry = { reason: string; points: number; chapterId?: string | null; createdAt?: string };
type Attempt = { chapterId: string; kind?: string; score: number; total: number; details?: any[]; createdAt?: string };
type UserT = { id: string; email: string; name: string; points: number };

/* ---------- Quiz component ---------- */
function QuizBlock({ chapter, onFinish, examMode = false, questions, title }: { chapter?: Chapter; onFinish: (score: number, total: number, details: any[]) => void; examMode?: boolean; questions?: QuizQ[]; title?: string }) {
  const qs = questions || chapter!.quiz;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const score = qs.filter(q => answers[q.id] === q.answer).length;
  const submit = () => {
    setDone(true);
    const details = qs.map(q => ({ questionId: q.id, topic: q.topic, correct: answers[q.id] === q.answer, chapterId: chapter?.id || q.id.split("-")[0] }));
    onFinish(score, qs.length, details);
    setTimeout(() => document.getElementById(examMode ? "exam-result" : `quiz-result-${chapter?.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-amber-300 dark:bg-amber-500 dark:text-stone-950">{qs.length} questions</span>
        <span className="text-sm text-stone-500">10 points par bonne réponse • la correction s'explique en dessous</span>
        {done && <span className={`ml-auto rounded-full px-4 py-1.5 font-extrabold ${score === qs.length ? "bg-emerald-500 text-white" : score >= qs.length / 2 ? "bg-amber-500 text-stone-950" : "bg-red-500 text-white"}`}>{score}/{qs.length} {examMode ? `• ${Math.round(score / qs.length * 20)}/20` : ""}</span>}
      </div>
      {qs.map((q, qi) => {
        const picked = answers[q.id]; const isDone = done;
        return (
          <div key={q.id} className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
            <p className="font-bold"><span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 text-sm font-extrabold text-stone-950">{qi + 1}</span>{<V t={q.q} />}</p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">{q.topic}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                let cls = "border-stone-200 hover:border-amber-500 dark:border-stone-700";
                if (isDone && oi === q.answer) cls = "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200";
                else if (isDone && picked === oi && oi !== q.answer) cls = "border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200";
                else if (picked === oi) cls = "border-amber-500 bg-amber-50 dark:bg-amber-950";
                return <button key={oi} disabled={isDone} onClick={() => setAnswers({ ...answers, [q.id]: oi })} className={`rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium transition ${cls}`}>{String.fromCharCode(65 + oi)}. {<V t={opt} />}{isDone && oi === q.answer ? " ✓" : ""}{isDone && picked === oi && oi !== q.answer ? " ✗" : ""}</button>;
              })}
            </div>
            {isDone && <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">💡 {<V t={q.explain} />}</p>}
          </div>
        );
      })}
      {!done ? (
        <button onClick={submit} disabled={Object.keys(answers).length < qs.length} className="w-full rounded-2xl bg-amber-500 py-3.5 font-extrabold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40">
          {Object.keys(answers).length < qs.length ? `Réponds à toutes les questions (${Object.keys(answers).length}/${qs.length})` : "✓ Valider mon quiz et gagner mes points"}
        </button>
      ) : (
        <div id={examMode ? "exam-result" : `quiz-result-${chapter?.id}`} className="rounded-2xl bg-stone-900 p-5 text-center text-white dark:bg-amber-500 dark:text-stone-950">
          <p className="text-xl font-extrabold">{score === qs.length ? "🏆 Sans faute ! Tu es un champion." : score >= qs.length / 2 ? "👍 Beau travail !" : "💪 C'est en forgeant qu'on devient forgeron — relis les corrections ci-dessus."}</p>
          <p className="mt-1 opacity-80">+{score * 10} points gagnés • Tes points faibles sont mis à jour automatiquement</p>
          <button onClick={() => { setAnswers({}); setDone(false); }} className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-stone-900"><RotateCcw size={15} /> Refaire le quiz</button>
        </div>
      )}
    </div>
  );
}

/* ---------- Exercice component ---------- */
function ExerciceBlock({ ex }: { ex: any }) {
  const [shown, setShown] = useState(0);
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex flex-wrap items-center gap-2"><h4 className="font-extrabold">{ex.title}</h4><span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{ex.level}</span>
        <a href={wa(`GEI Expliqué — ${ex.title} : ${<V t={ex.statement} />} → ${<V t={ex.finalAnswer} />}`)} target="_blank" className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#25D366] px-3 py-1 text-xs font-bold text-white"><MessageCircle size={13} /> WhatsApp</a></div>
      <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{<V t={ex.statement} />}</p>
      <div className="mt-3 space-y-2">
        {ex.steps.slice(0, shown).map((s: any, i: number) => (
          <div key={i} className="animate-pop rounded-xl border-l-4 border-amber-500 bg-amber-50 p-3 dark:bg-amber-950/40"><p className="text-sm font-bold text-amber-900 dark:text-amber-200">{s.title}</p><p className="mt-0.5 text-sm text-stone-700 dark:text-stone-200">{<V t={s.body} />}</p></div>
        ))}
        {shown > 0 && shown >= ex.steps.length && <div className="animate-pop rounded-xl bg-stone-900 p-3 text-center font-extrabold text-amber-300 dark:bg-amber-500 dark:text-stone-950">✅ Réponse : {<V t={ex.finalAnswer} />}</div>}
      </div>
      {shown < ex.steps.length && <button onClick={() => setShown(shown + 1)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-extrabold text-stone-950 hover:bg-amber-400"><Play size={14} /> {shown === 0 ? "Voir la correction pas à pas" : `Étape suivante (${shown}/${ex.steps.length})`}</button>}
      {shown >= ex.steps.length && <button onClick={() => setShown(0)} className="mt-3 text-sm font-bold text-amber-700 underline dark:text-amber-400">↺ Masquer la correction</button>}
    </div>
  );
}

/* ================= MAIN ================= */
export default function Home() {
  const [dark, setDark] = useState(false);
  const [offlineToggle, setOffline] = useState(false);
  const [browserOffline, setBrowserOffline] = useState(false);
  const offline = offlineToggle || browserOffline;
  const [user, setUser] = useState<UserT | null>(null);
  const [view, setView] = useState<string>("home");
  const [chapterId, setChapterId] = useState<string>("ch1");
  const [query, setQuery] = useState(""); const [searchOpen, setSearchOpen] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [awarded, setAwarded] = useState<string[]>([]);
  const [unlocks, setUnlocks] = useState<string[]>(["ch1", "ch2"]);
  const [hasPaid, setHasPaid] = useState(false);
  const [myTeachCount, setMyTeachCount] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [lastPos, setLastPos] = useState<{ chapterId: string; notionId: string; label: string } | null>(null);
  const [toasts, setToasts] = useState<{ id: number; msg: string }[]>([]);
  const [loginOpen, setLoginOpen] = useState(false);
  const [payPack, setPayPack] = useState<any>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [questionsMap, setQuestionsMap] = useState<Record<string, any[]>>({});
  const [teachPosts, setTeachPosts] = useState<any[]>([]);
  const [liked, setLiked] = useState<string[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [lbScope, setLbScope] = useState("general"); const [lbChapter, setLbChapter] = useState("ch1");
  const [lbDetail, setLbDetail] = useState<any>(null); const [lbOpenUser, setLbOpenUser] = useState<string | null>(null);
  const [lbUpdated, setLbUpdated] = useState("");
  const [examPhase, setExamPhase] = useState<"idle" | "run" | "done">("idle");
  const [examQs, setExamQs] = useState<QuizQ[]>([]); const [examTime, setExamTime] = useState(15 * 60);
  const [examScore, setExamScore] = useState<{ score: number; total: number } | null>(null);
  const [questionText, setQuestionText] = useState(""); const [listening, setListening] = useState(false);
  const [teachForm, setTeachForm] = useState({ notionId: ALL_NOTIONS[0].id, title: "", content: "" });
  const [teachListening, setTeachListening] = useState(false);
  const recogRef = useRef<any>(null);
  const [loginForm, setLoginForm] = useState({ name: "", email: "" });
  const [demoUsers, setDemoUsers] = useState<any[]>([]);
  const DIRECT_FEDAPAY_LINK = "https://me.fedapay.com/sDtUPIrT";
  const [exoFilter, setExoFilter] = useState("all");
  const [polyForm, setPolyForm] = useState({ name: "", chapterLabel: "Chapitre 1 — Grandeurs électriques & Loi d'Ohm", pages: "", note: "" });
  const [polyFiles, setPolyFiles] = useState<{ fileName: string; mimeType: string; fileSize: number; dataUrl: string }[]>([]);
  const [polyList, setPolyList] = useState<any[]>([]);
  const [polyBusy, setPolyBusy] = useState(false);
  const [polyDrag, setPolyDrag] = useState(false);

  const toast = (msg: string) => { const id = Date.now() + Math.random(); setToasts(t => [...t, { id, msg }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500); };
  const chapter = CHAPTERS.find(c => c.id === chapterId)!;
  const isUnlocked = (id: string) => CHAPTERS.find(c => c.id === id)?.free || unlocks.includes(id);
  const myPoints = user ? user.points + logs.filter(l => (l as any)._local).reduce((s, l) => s + l.points, 0) : logs.reduce((s, l) => s + l.points, 0);

  /* init from localStorage */
  useEffect(() => {
    try {
      const u = localStorage.getItem("gei_user"); if (u) setUser(JSON.parse(u));
      const s = localStorage.getItem("gei_app_v1");
      if (s) { const p = JSON.parse(s); setCompleted(p.completed || []); setAwarded(p.awarded || []); setUnlocks(p.unlocks?.length ? p.unlocks : ["ch1", "ch2"]); setLogs(p.logs || []); setAttempts(p.attempts || []); setLastPos(p.lastPos || null); setHasPaid(!!p.hasPaid); setMyTeachCount(p.myTeachCount || 0); if (p.dark) setDark(true); if (p.offline) setOffline(true); }
    } catch {}
    const on = () => setBrowserOffline(false), off = () => setBrowserOffline(true);
    window.addEventListener("online", on); window.addEventListener("offline", off); setBrowserOffline(!navigator.onLine);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => {
    try { localStorage.setItem("gei_app_v1", JSON.stringify({ completed, awarded, unlocks, logs: logs.filter((l: any) => l._local || !user), attempts, lastPos, hasPaid, myTeachCount, dark, offline: offlineToggle })); } catch {}
  }, [completed, awarded, unlocks, logs, attempts, lastPos, hasPaid, myTeachCount, dark, offlineToggle, user]);

  async function refreshState(uid: string) {
    try {
      const r = await fetch(`/api/state?userId=${uid}`); if (!r.ok) return; const d = await r.json();
      setUser(d.user); localStorage.setItem("gei_user", JSON.stringify(d.user));
      setCompleted(prev => Array.from(new Set([...prev, ...d.progress.filter((p: any) => p.completed).map((p: any) => p.notionId)])));
      setUnlocks(prev => Array.from(new Set(["ch1", "ch2", ...prev, ...d.unlocks])));
      setLogs(d.pointsLog.map((l: any) => ({ reason: l.reason, points: l.points, chapterId: l.chapterId, createdAt: l.createdAt })));
      setAttempts(d.quizAttempts.map((a: any) => ({ chapterId: a.chapterId, kind: a.kind, score: a.score, total: a.total, details: a.details || [], createdAt: a.createdAt })));
      setHasPaid(d.payments.length > 0); setQuestionsMap(prev => { const m = { ...prev }; d.questions.forEach((q: any) => { m[q.chapterId] = m[q.chapterId] || []; if (!m[q.chapterId].some((x: any) => x.id === q.id)) m[q.chapterId].unshift(q); }); return m; });
      setTeachPosts(d.teachPosts);
      setMyTeachCount(d.teachPosts.filter((t: any) => t.userId === uid).length);
    } catch {}
  }
  useEffect(() => { if (user?.id && !offline) refreshState(user.id); }, [user?.id]); // eslint-disable-line

  async function login(name: string, email: string) {
    if (!name.trim() || !email.includes("@")) { toast("⚠️ Entre ton nom et un email Gmail valide."); return; }
    try {
      const r = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setUser(d.user); localStorage.setItem("gei_user", JSON.stringify(d.user)); setLoginOpen(false);
      toast(d.isNew ? `👋 Bienvenue ${d.user.name.split(" ")[0]} ! +20 points` : `👋 Ravi de te revoir, ${d.user.name.split(" ")[0]} !`);
      if (d.badges?.length) d.badges.forEach((b: string) => toast(`🏅 Badge débloqué : ${b}`));
      setTimeout(() => refreshState(d.user.id), 300);
    } catch { toast("❌ Connexion impossible. Vérifie ta connexion."); }
  }
  function openLogin() { setLoginOpen(true); fetch("/api/auth").then(r => r.json()).then(d => setDemoUsers((d.users || []).filter((u: any) => u.isSeed).slice(0, 6))).catch(() => {}); }

  function addLocalLog(reason: string, pts: number, ch?: string) { setLogs(prev => [{ reason, points: pts, chapterId: ch, _local: true, createdAt: new Date().toISOString() } as any, ...prev]); if (user) setUser({ ...user, points: user.points + pts }); }

  async function markCompris(notion: any) {
    setLastPos({ chapterId: notion.chapterId || chapterId, notionId: notion.id, label: `${chapter.num} — ${notion.title}` });
    if (!completed.includes(notion.id)) setCompleted([...completed, notion.id]);
    if (awarded.includes(notion.id)) { toast("✅ Déjà validé, bien joué !"); return; }
    setAwarded([...awarded, notion.id]);
    if (user && !offline) {
      try { const r = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: user.id, chapterId: notion.chapterId || chapterId, notionId: notion.id, title: notion.title }) }); const d = await r.json(); toast("✅ Notion comprise ! +10 points"); d.badges?.forEach((b: string) => toast(`🏅 Badge : ${b}`)); refreshState(user.id); return; } catch {}
    }
    addLocalLog(`Notion comprise : ${notion.title}`, 10, notion.chapterId || chapterId); toast("✅ Notion comprise ! +10 points");
  }

  async function saveQuiz(chId: string, kind: string, score: number, total: number, details: any[]) {
    setAttempts(prev => [{ chapterId: chId, kind, score, total, details, createdAt: new Date().toISOString() }, ...prev]);
    if (user && !offline) {
      try { const r = await fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: user.id, chapterId: chId, kind, score, total, details }) }); const d = await r.json(); toast(`🎯 +${d.pointsAwarded} points !`); d.badges?.forEach((b: string) => toast(`🏅 Badge débloqué : ${b}`)); refreshState(user.id); return; } catch {}
    }
    addLocalLog(kind === "exam" ? `Examen blanc terminé (${score}/${total})` : `Quiz ${chId} réussi (${score}/${total})`, score * 10, chId);
    toast(`🎯 +${score * 10} points !`);
  }

  /* badges (calculés localement, synchronisés avec le serveur) */
  const earnedBadges = useMemo(() => {
    const ids = new Set<string>();
    if (user) ids.add("bienvenue");
    if (attempts.some(a => a.chapterId === "ch1" && a.total && a.score / a.total >= 0.8)) ids.add("ohm");
    if (attempts.some(a => a.chapterId === "ch2" && a.total && a.score / a.total >= 0.8)) ids.add("kirchhoff");
    if (attempts.some(a => a.total && a.score === a.total)) ids.add("sans-faute");
    if (attempts.length >= 3) ids.add("courageux");
    if (completed.length >= 5) ids.add("serieuse");
    if (myTeachCount >= 1) ids.add("prof-herbe");
    if (myTeachCount >= 3) ids.add("vrai-prof");
    if (hasPaid) ids.add("debloqueur");
    if (attempts.some(a => a.kind === "exam" && a.total && a.score / a.total >= 0.6)) ids.add("examen-ok");
    return ids;
  }, [user, attempts, completed, myTeachCount, hasPaid]);

  /* points faibles */
  const topicStats = useMemo(() => {
    const m: Record<string, { total: number; correct: number }> = {};
    attempts.forEach(a => (a.details || []).forEach((d: any) => { if (!d.topic) return; m[d.topic] = m[d.topic] || { total: 0, correct: 0 }; m[d.topic].total++; if (d.correct) m[d.topic].correct++; }));
    return Object.entries(m).map(([topic, v]) => ({ topic, ...v, pct: v.total ? Math.round(v.correct / v.total * 100) : 0 })).sort((a, b) => a.pct - b.pct);
  }, [attempts]);
  const weakTopics = topicStats.filter(t => t.pct < 80);

  /* recherche */
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase(); if (q.length < 2) return [];
    const res: any[] = [];
    CHAPTERS.forEach(c => { if (c.title.toLowerCase().includes(q)) res.push({ type: "Chapitre", title: c.title, sub: `Chapitre ${c.num}`, chapterId: c.id }); c.notions.forEach(n => { if ((n.title + n.simple + n.formula).toLowerCase().includes(q)) res.push({ type: "Notion", title: n.title, sub: `Chapitre ${c.num} — ${c.title}`, chapterId: c.id, notionId: n.id }); }); c.fiche.forEach(f => { if (f.toLowerCase().includes(q)) res.push({ type: "Fiche", title: f, sub: `Chapitre ${c.num}`, chapterId: c.id }); }); });
    return res.slice(0, 9);
  }, [query]);

  function goToChapter(chId: string, notionId?: string) {
    const ch = CHAPTERS.find(c => c.id === chId)!;
    if (!isUnlocked(chId)) { setPayPack(packForChapter(chId)); return; }
    setChapterId(chId); setView("chapter"); setSearchOpen(false); setQuery("");
    setLastPos({ chapterId: chId, notionId: notionId || ch.notions[0].id, label: `${ch.num} — ${notionId ? ch.notions.find(n => n.id === notionId)?.title : ch.title}` });
    setTimeout(() => document.getElementById(notionId ? `notion-${notionId}` : "chapter-top")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    fetchQuestions(chId);
  }
  async function fetchQuestions(chId: string) {
    try { const r = await fetch(`/api/questions?chapterId=${chId}`); const d = await r.json(); setQuestionsMap(m => ({ ...m, [chId]: d.questions })); } catch {}
  }
  useEffect(() => { if (view === "profmode" && !teachPosts.length) fetch("/api/teach").then(r => r.json()).then(d => setTeachPosts(d.posts || [])).catch(() => {}); }, [view]); // eslint-disable-line

  /* classement en direct */
  async function loadLeaderboard() {
    try { const r = await fetch(`/api/leaderboard?scope=${lbScope}&chapterId=${lbChapter}${lbOpenUser ? `&detailUserId=${lbOpenUser}` : ""}`); const d = await r.json(); setLeaderboard(d.ranked || []); setLbUpdated(new Date().toLocaleTimeString("fr-FR")); if (lbOpenUser) setLbDetail(d.detail); } catch {}
  }
  useEffect(() => { if (view !== "classement") return; loadLeaderboard(); const iv = setInterval(loadLeaderboard, 5000); return () => clearInterval(iv); }, [view, lbScope, lbChapter, lbOpenUser]); // eslint-disable-line

  /* examen timer */
  useEffect(() => { if (examPhase !== "run") return; const iv = setInterval(() => setExamTime(t => { if (t <= 1) { clearInterval(iv); return 0; } return t - 1; }), 1000); return () => clearInterval(iv); }, [examPhase]);

  function toggleMic(setter: (t: string) => void, setState: (b: boolean) => void, append = false, current = "") {
    if (listening || teachListening) { recogRef.current?.stop?.(); return; }
    setState(true);
    recogRef.current = startListening(t => { setter(append ? (current + " " + t).trim() : t); setState(false); toast("🎤 Transcrit ! Vérifie et envoie."); }, () => setState(false));
  }

  async function sendQuestion() {
    const text = questionText.trim(); if (!text) return;
    const localQ = { id: "local-" + Date.now(), name: user?.name || "Toi (hors connexion)", text, viaVocal: listening, chapterId, createdAt: new Date().toISOString() };
    setQuestionsMap(m => ({ ...m, [chapterId]: [localQ, ...(m[chapterId] || [])] })); setQuestionText("");
    if (user && !offline) {
      try { const r = await fetch("/api/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: user.id, name: user.name, chapterId, text, viaVocal: false }) }); const d = await r.json(); toast("❓ Question envoyée au prof ! +5 points"); d.badges?.forEach((b: string) => toast(`🏅 Badge : ${b}`)); refreshState(user.id); return; } catch {}
    }
    addLocalLog(`Question posée (Chapitre ${chapter.num})`, 5, chapterId); toast("❓ Question sauvegardée ! +5 points");
  }

  async function submitTeach() {
    if (teachForm.content.trim().length < 20) { toast("✍️ Écris un peu plus (20 caractères mini) pour aider la salle."); return; }
    const notion = ALL_NOTIONS.find(n => n.id === teachForm.notionId)!;
    const pts = teachForm.content.length >= 300 ? 50 : teachForm.content.length >= 150 ? 35 : teachForm.content.length >= 60 ? 20 : 10;
    const localPost = { id: "local-" + Date.now(), authorName: user?.name || "Toi", title: teachForm.title || `J'explique : ${notion.title}`, content: teachForm.content, chapterId: notion.chapterId, notionId: notion.id, pointsAwarded: pts, likes: 0, createdAt: new Date().toISOString() };
    setTeachPosts(p => [localPost, ...p]); setMyTeachCount(c => c + 1);
    if (user && !offline) {
      try { const r = await fetch("/api/teach", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: user.id, authorName: user.name, chapterId: notion.chapterId, notionId: notion.id, title: teachForm.title, content: teachForm.content }) }); const d = await r.json(); toast(`🎤 Publié ! +${d.post.pointsAwarded} points`); d.badges?.forEach((b: string) => toast(`🏅 Badge : ${b}`)); refreshState(user.id); }
      catch { addLocalLog("« Deviens le prof » publié", pts, notion.chapterId); }
    } else addLocalLog("« Deviens le prof » publié", pts, notion.chapterId);
    setTeachForm({ ...teachForm, title: "", content: "" });
  }
  async function likePost(post: any) {
    if (liked.includes(post.id)) return; setLiked([...liked, post.id]);
    setTeachPosts(p => p.map(x => x.id === post.id ? { ...x, likes: (x.likes || 0) + 1 } : x));
    if (!String(post.id).startsWith("local") && !offline) { try { await fetch("/api/teach", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: post.id }) }); } catch {} }
  }

  async function loadPolycopie() {
    try { const r = await fetch("/api/polycopie"); const d = await r.json(); setPolyList(d.uploads || []); } catch {}
  }
  useEffect(() => { if (view === "polycopie") loadPolycopie(); }, [view]); // eslint-disable-line
  useEffect(() => { if (user && !polyForm.name) setPolyForm(f => ({ ...f, name: user.name })); }, [user]); // eslint-disable-line

  async function onPolyFiles(files: FileList | File[]) {
    const list = Array.from(files).slice(0, 20);
    if (!list.length) return;
    setPolyBusy(true);
    try {
      const converted = await Promise.all(list.map(fileToPolycopie));
      setPolyFiles(prev => [...prev, ...converted].slice(0, 20));
      toast(`📸 ${converted.length} page(s) prête(s) — vérifie l'aperçu puis envoie !`);
    } catch { toast("❌ Impossible de lire ces fichiers. Réessaie avec des photos JPG/PNG ou un PDF."); }
    setPolyBusy(false);
  }

  async function sendPolycopie() {
    if (!polyFiles.length) { toast("📸 Ajoute d'abord des photos de pages (ou glisse-les ici)."); return; }
    const payload = { userId: user?.id || null, authorName: polyForm.name || user?.name || "Étudiant GEI", chapterLabel: polyForm.chapterLabel, pageLabel: polyForm.pages, note: polyForm.note, files: polyFiles };
    if (user && !offline) {
      try {
        const r = await fetch("/api/polycopie", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setPolyList(prev => [...(d.uploads || []), ...prev]); setPolyFiles([]);
        toast(`✅ Polycopié reçu ! ${d.uploads.length} page(s) — je vais recréer de beaux schémas à partir de tes pages. +15 pts`);
        d.badges?.forEach((b: string) => toast(`🏅 Badge : ${b}`)); refreshState(user.id); return;
      } catch {}
    }
    // hors-ligne / non connecté : garde locale des aperçus
    const local = polyFiles.map((f, i) => ({ id: "local-poly-" + Date.now() + i, authorName: payload.authorName, chapterLabel: polyForm.chapterLabel, pageLabel: polyForm.pages, note: polyForm.note, fileName: f.fileName, mimeType: f.mimeType, dataUrl: f.dataUrl, status: "recu", createdAt: new Date().toISOString() }));
    setPolyList(prev => [...local, ...prev]); setPolyFiles([]);
    addLocalLog("Polycopié envoyé 📸 Merci !", 15); toast("✅ Pages gardées sur cet appareil (hors connexion) — reconnecte-toi pour les envoyer au serveur.");
  }

  function openFedaPayLink() {
    window.open(DIRECT_FEDAPAY_LINK, "_blank", "noopener");
    toast("🔗 Lien FedaPay ouvert — paie 100 FCFA, puis clique sur « J'ai payé ».");
  }

  const profMsg = useMemo(() => {
    const first = user?.name?.split(" ")[0] || "mon champion";
    if (!attempts.length) return `${first}, bienvenue ! Commence par le Chapitre 1 (gratuit), marque chaque notion comprise, puis lance le quiz. Je te connais déjà : tu apprends mieux avec des exemples concrets — c'est pour ça que chaque notion a le sien.`;
    const best = Math.max(...attempts.map(a => a.total ? a.score / a.total : 0));
    const weak = weakTopics[0];
    return `${first}, je te suis : ${completed.length} notion(s) comprise(s), meilleur quiz à ${Math.round(best * 100)}%. ${weak ? `Ton point à retravailler : « ${weak.topic} » (${weak.pct}%). Je te conseille de revoir la notion correspondante puis de refaire un quiz.` : "Aucun point faible détecté pour l'instant — continue comme ça !"} ${lastPos ? `Tu t'étais arrêté à : ${lastPos.label}.` : ""}`;
  }, [user, attempts, completed, weakTopics, lastPos]);

  const tabs = [
    { id: "home", label: "📚 Parcours", icon: BookOpen }, { id: "fiches", label: "🗂️ Fiches de révision", icon: FileText },
    { id: "exercices", label: "✏️ Exercices corrigés", icon: PenLine }, { id: "examen", label: "🎓 Examen blanc", icon: GraduationCap },
    { id: "classement", label: "🏆 Classement de la salle", icon: Trophy }, { id: "faiblesses", label: "🎯 Mes points faibles", icon: Target },
    { id: "profmode", label: "🎤 Deviens le prof", icon: Mic },
    { id: "ressources", label: "📚 Ressources du polycopié", icon: BookOpen },
    { id: "polycopie", label: "📸 Mon polycopié", icon: Camera },
  ];

  const bestFor = (chId: string) => { const a = attempts.filter(x => x.chapterId === chId && x.kind !== "exam"); return a.length ? Math.max(...a.map(x => x.total ? x.score / x.total : 0)) : null; };
  const progFor = (ch: Chapter) => Math.round(ch.notions.filter(n => completed.includes(n.id)).length / ch.notions.length * 100);

  return (
    <div className="min-h-screen bg-[#FFFBEB] text-stone-900 dark:bg-[#12100C] dark:text-stone-100">
      {/* ===== HEADER + RECHERCHE ===== */}
      <header className="sticky top-0 z-40 border-b border-amber-200 bg-[#FFFBEB]/95 backdrop-blur dark:border-stone-800 dark:bg-[#12100C]/95">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <button onClick={() => setView("home")} className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-stone-950"><Zap size={22} strokeWidth={2.5} /></span>
            <span className="text-left leading-tight"><span className="block text-lg font-extrabold tracking-tight">GEI Expliqué</span><span className="block text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">Électricité Générale • 1ère année IT</span></span>
          </button>
          <div className="relative mx-auto w-full max-w-xl flex-1">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={query} onChange={e => { setQuery(e.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} placeholder="🔍 Rechercher : loi d'Ohm, Kirchhoff, condensateur, résonance…" className="w-full rounded-full border-2 border-amber-300 bg-white py-2.5 pl-11 pr-4 text-sm font-medium outline-none transition focus:border-amber-500 dark:border-stone-700 dark:bg-stone-900" />
            {searchOpen && query.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900">
                {searchResults.length === 0 ? <p className="p-4 text-sm text-stone-500">Aucun résultat pour « {query} » — essaie « Ohm » ou « puissance ».</p> :
                  searchResults.map((r, i) => <button key={i} onClick={() => goToChapter(r.chapterId, r.notionId)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-amber-50 dark:hover:bg-stone-800"><span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-extrabold text-stone-950">{r.type}</span><span className="min-w-0"><span className="block truncate text-sm font-bold">{r.title}</span><span className="block truncate text-xs text-stone-500">{r.sub}</span></span></button>)}
              </div>)}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button title={offlineToggle ? "Quitter le mode hors connexion" : "Mode hors connexion"} onClick={() => { setOffline(!offlineToggle); toast(!offlineToggle ? "📴 Mode hors connexion activé — tout est gardé sur ton appareil." : "📶 Retour en ligne !"); }} className={`hidden h-10 w-10 items-center justify-center rounded-full border-2 sm:flex ${offlineToggle ? "border-amber-500 bg-amber-500 text-stone-950" : "border-stone-300 dark:border-stone-700"}`}>{offlineToggle ? <WifiOff size={18} /> : <Wifi size={18} />}</button>
            <button title="Mode nuit / jour" onClick={() => setDark(!dark)} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-stone-300 dark:border-stone-700">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button onClick={() => user ? setProfileOpen(true) : openLogin()} className="flex items-center gap-2 rounded-full bg-stone-900 py-1.5 pl-1.5 pr-3 text-white dark:bg-amber-500 dark:text-stone-950">
              {user ? <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-stone-950 dark:bg-stone-900 dark:text-amber-300">{initials(user.name)}</span> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-stone-950"><User size={16} /></span>}
              <span className="hidden text-left leading-tight md:block"><span className="flex items-center gap-1 text-sm font-extrabold"><Star size={13} className="text-amber-400" />{myPoints} pts</span><span className="block max-w-[110px] truncate text-[11px] opacity-70">{user ? user.name.split(" ")[0] : "Se connecter"}</span></span>
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3">
          {tabs.map(t => <button key={t.id} onClick={() => setView(t.id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${view === t.id || (t.id === "home" && view === "chapter") ? "bg-amber-500 text-stone-950" : "bg-white text-stone-600 hover:bg-amber-100 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"}`}>{t.label}</button>)}
          <a href={wa("⚡ GEI Expliqué — L'électricité générale expliquée simplement, comme à un ami ! Chapitres illustrés, quiz, exercices corrigés et examen blanc pour la 1ère année GEI.")} target="_blank" className="ml-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"><MessageCircle size={15} /> Partager WhatsApp</a>
        </nav>
      </header>

      {offline && <div className="bg-amber-500 px-4 py-2 text-center text-sm font-bold text-stone-950">📴 Mode hors connexion{browserOffline && !offlineToggle ? " (pas de réseau détecté)" : ""} — tes progrès, quiz et déblocages sont sauvegardés sur cet appareil et se resynchroniseront.</div>}

      <main className="mx-auto max-w-7xl px-4 pb-24">
        {/* ===== ACCUEIL / PARCOURS ===== */}
        {view === "home" && <>
          <section className="grid items-center gap-8 py-8 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-amber-300 dark:bg-amber-500 dark:text-stone-950"><Sparkles size={13} /> Recréé proprement depuis ton polycopié — sans photos floues</span>
              <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">L'électricité,<br />expliquée comme<br /><span className="text-amber-600 dark:text-amber-400">à un ami.</span></h1>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-stone-600 dark:text-stone-300">Chaque notion = <strong>explication simple</strong> + <strong>formule</strong> + <strong>beau schéma</strong> + <strong>petit exemple calculé</strong>. Dans l'ordre exact de ton polycopié d'Électricité Générale, 1ère année GEI.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => goToChapter("ch1")} className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 font-extrabold text-stone-950 shadow-lg shadow-amber-500/25 hover:bg-amber-400"><Play size={18} /> Commencer — Chapitre 1 gratuit</button>
                <button onClick={() => setView("polycopie")} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 font-extrabold text-amber-300 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950"><Camera size={18} /> Envoyer mon polycopié</button>
                {lastPos && <button onClick={() => goToChapter(lastPos.chapterId, lastPos.notionId)} className="inline-flex items-center gap-2 rounded-full border-2 border-stone-900 px-6 py-3.5 font-extrabold dark:border-amber-400 dark:text-amber-300"><RotateCcw size={17} /> Reprendre où tu t'es arrêté</button>}
              </div>
              {lastPos && <p className="mt-3 text-sm font-semibold text-stone-500">📌 Dernière position sauvegardée : {lastPos.label}</p>}
              <div className="mt-7 grid max-w-md grid-cols-3 gap-3 text-center">
                {[["6", "chapitres du polycopié"], ["21", "notions illustrées"], ["100 F", "par pack de 2 chap."]].map(([v, l]) => <div key={l} className="rounded-2xl border border-amber-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900"><p className="text-xl font-extrabold text-amber-600 dark:text-amber-400">{v}</p><p className="text-[11px] font-semibold text-stone-500">{l}</p></div>)}
              </div>
            </div>
            <div className="relative">
              <img src="/images/hero-gei.jpg" alt="Étudiant GEI apprenant l'électricité" className="aspect-[4/3] w-full rounded-[2rem] border-4 border-stone-900 object-cover shadow-2xl dark:border-amber-500" />
              <div className="floaty absolute -left-3 top-6 rounded-2xl bg-stone-900 px-4 py-2.5 text-white shadow-xl dark:bg-amber-500 dark:text-stone-950"><p className="text-[10px] font-bold uppercase tracking-wider opacity-70">Loi d'Ohm</p><p className="font-mono text-lg font-extrabold">U = R × I</p></div>
              <div className="floaty absolute -right-2 bottom-8 rounded-2xl bg-white px-4 py-2.5 shadow-xl dark:bg-stone-900" style={{ animationDelay: "1.2s" }}><p className="flex items-center gap-1.5 font-extrabold text-emerald-600"><Flame size={16} /> {myPoints} points</p><p className="text-[11px] text-stone-500">badges : {earnedBadges.size} débloqués</p></div>
            </div>
          </section>

          {/* Le Prof qui te connaît */}
          <section className="mb-10 flex flex-col gap-4 rounded-[1.75rem] bg-stone-900 p-6 text-white sm:flex-row sm:items-center dark:bg-stone-900 dark:ring-1 dark:ring-amber-500/40">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-amber-500 text-3xl">🧑‍🏫</div>
            <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-amber-400">Le Prof qui te connaît</p><p className="mt-1 leading-relaxed">{profMsg}</p></div>
            <div className="flex shrink-0 gap-2">
              <button onClick={() => speak(profMsg)} className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-stone-950"><Volume2 size={16} /> Écouter le prof</button>
              <button onClick={() => setView("faiblesses")} className="rounded-full border border-stone-600 px-4 py-2.5 text-sm font-bold">Voir mes points faibles</button>
            </div>
          </section>

          {/* Tarifs FedaPay */}
          <section className="mb-12">
            <h2 className="text-2xl font-extrabold">💳 Paiement FedaPay — simple et pour toujours</h2>
            <p className="mt-1 text-stone-500">MTN MoMo, Moov Money ou carte. Après paiement, tes 2 chapitres restent débloqués pour toujours.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PACKS.map(p => {
                const owned = p.chapters.every(c => unlocks.includes(c));
                return <div key={p.id} className={`relative rounded-3xl border-2 p-5 ${p.amount === 0 ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30" : "border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"}`}>
                  <p className="font-extrabold">{p.label}</p><p className="mt-1 text-sm text-stone-500">{p.note}</p>
                  <p className="mt-3 text-3xl font-extrabold">{p.amount === 0 ? "0 F" : "100 F"}<span className="text-sm font-semibold text-stone-400"> / 2 chapitres</span></p>
                  {owned ? <p className="mt-4 flex items-center gap-2 font-bold text-emerald-600"><Check /> Débloqué pour toujours ✓</p>
                    : p.amount === 0 ? <p className="mt-4 font-bold text-emerald-600">✓ Ouvert à tous</p>
                    : <button onClick={() => setPayPack(p)} className="mt-4 w-full rounded-full bg-amber-500 py-2.5 font-extrabold text-stone-950 hover:bg-amber-400">Payer — 100 FCFA</button>}
                </div>;
              })}
            </div>
          </section>

          <h2 className="text-2xl font-extrabold">📚 Ton parcours — dans l'ordre du polycopié</h2>
          <p className="mt-1 text-stone-500">Chapitres 1 & 2 gratuits pour tester. À partir du chapitre 3 : 100 FCFA = 2 chapitres débloqués.</p>
          <div className="mt-6 space-y-4">
            {CHAPTERS.map(ch => {
              const locked = !isUnlocked(ch.id); const prog = progFor(ch); const best = bestFor(ch.id); const pack = packForChapter(ch.id);
              return (
                <article key={ch.id} className="group relative overflow-hidden rounded-3xl border border-stone-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-stone-800 dark:bg-stone-900 sm:p-6">
                  <div className="absolute left-0 top-0 h-full w-2" style={{ background: ch.color }} />
                  <div className="flex flex-wrap items-start gap-4 pl-2">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white" style={{ background: ch.color }}>{ch.num}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-extrabold">{ch.title}</h3>
                        {ch.free ? <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-extrabold text-white">GRATUIT</span> : locked ? <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-xs font-extrabold text-amber-300 dark:bg-amber-500 dark:text-stone-950">100 F = Ch.{pack.chapters[0].slice(2)}+{pack.chapters[1].slice(2)}</span> : <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-extrabold text-white">DÉBLOQUÉ ✓</span>}
                      </div>
                      <p className="mt-0.5 text-sm font-medium text-stone-500">{ch.subtitle} • <Clock size={12} className="inline" /> {ch.duration} • {ch.difficulty}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">{ch.notions.map(n => <span key={n.id} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${completed.includes(n.id) ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-50 text-stone-600 dark:bg-stone-800 dark:text-stone-300"}`}>{completed.includes(n.id) ? "✓ " : ""}{n.title}</span>)}</div>
                      {(prog > 0 || best !== null) && <div className="mt-3 flex max-w-md items-center gap-3"><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"><div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: prog + "%" }} /></div><span className="text-xs font-bold text-stone-500">{prog}% {best !== null && `• Quiz : ${Math.round(best * 100)}%`}</span></div>}
                    </div>
                    <div className="flex shrink-0 flex-col gap-2">
                      {locked ? <button onClick={() => setPayPack(pack)} className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-3 font-extrabold text-stone-950 hover:bg-amber-400"><Lock size={16} /> Débloquer Ch.{pack.chapters[0].slice(2)}+{pack.chapters[1].slice(2)} — 100 F</button>
                        : <button onClick={() => goToChapter(ch.id)} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-3 font-extrabold text-amber-300 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950">Ouvrir le chapitre <ChevronDown size={16} className="-rotate-90" /></button>}
                      <a href={wa(`⚡ GEI Expliqué — Chapitre ${ch.num} : ${ch.title}. ${ch.fiche[0]} • ${ch.fiche[1]}`)} target="_blank" className="inline-flex items-center justify-center gap-1.5 rounded-full border border-stone-200 px-4 py-2 text-xs font-bold text-stone-500 dark:border-stone-700"><MessageCircle size={13} /> Partager ce chapitre</a>
                    </div>
                  </div>
                  {locked && <p className="mt-3 pl-2 text-xs font-semibold text-stone-400">🔒 Aperçu : {ch.notions.map(n => n.title).join(" • ")} — débloque le pack pour voir les explications, schémas, exemples et le quiz.</p>}
                </article>
              );
            })}
          </div>
        </>}

        {/* ===== CHAPITRE ===== */}
        {view === "chapter" && (
          <div id="chapter-top" className="pt-6">
            <button onClick={() => setView("home")} className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-bold dark:border-stone-700 dark:bg-stone-900"><ArrowLeft size={16} /> Tous les chapitres</button>
            <div className="mt-5 rounded-[1.75rem] p-6 text-white sm:p-8" style={{ background: chapter.color }}>
              <p className="text-sm font-bold uppercase tracking-wider opacity-80">Chapitre {chapter.num} sur 8 • {chapter.duration} • {chapter.difficulty}</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">{chapter.title}</h2>
              <p className="mt-3 max-w-3xl text-lg leading-relaxed opacity-95">{chapter.intro}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={wa(`⚡ Chapitre ${chapter.num} GEI Expliqué : ${chapter.title} — ${chapter.fiche.join(" • ")}`)} target="_blank" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-stone-900"><MessageCircle size={15} /> Partager sur WhatsApp</a>
                <button onClick={() => { setView("fiches"); }} className="rounded-full bg-stone-900/85 px-4 py-2 text-sm font-extrabold text-white">🗂️ Fiche de révision du chapitre</button>
              </div>
            </div>

            <div className="mt-8 space-y-10">
              {chapter.notions.map((n, i) => {
                const done = completed.includes(n.id);
                return (
                  <section key={n.id} id={`notion-${n.id}`} className="scroll-mt-36 rounded-[1.75rem] border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full px-3 py-1 text-xs font-extrabold text-white" style={{ background: chapter.color }}>Notion {chapter.num}.{i + 1}</span>
                      <span className="text-xs font-semibold text-stone-400">{n.minutes} min</span>
                      {done && <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-extrabold text-white">✓ COMPRISE</span>}
                      <button onClick={() => speak(`${n.title}. ${<V t={n.simple} />} Formule : ${<V t={n.formula} />}. Exemple : ${<V t={n.example} />}`)} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-200"><Volume2 size={14} /> Écouter</button>
                    </div>
                    <h3 className="mt-3 text-2xl font-extrabold">{n.title}</h3>
                    <div className="mt-3 flex gap-3 rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/40"><Lightbulb className="mt-0.5 shrink-0 text-amber-600" size={20} /><p className="leading-relaxed"><strong className="text-amber-800 dark:text-amber-300">Comme à un ami :</strong> {<V t={n.analogy} />}</p></div>
                    <p className="mt-4 leading-relaxed text-stone-700 dark:text-stone-200">{<V t={n.simple} />}</p>
                    <div className="mt-5"><Diagram kind={n.diagram} title={n.title} /></div>
                    <div className="mt-5 rounded-2xl bg-stone-900 p-5 text-center dark:bg-amber-500">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400 dark:text-stone-700">📐 La formule à retenir</p>
                      <p className="mt-1 font-mono text-xl font-extrabold text-amber-300 dark:text-stone-950 sm:text-2xl">{<V t={n.formula} />}</p>
                      {n.formulaNote && <p className="mt-1 text-sm text-stone-400 dark:text-stone-700">{<V t={n.formulaNote} />}</p>}
                    </div>
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30"><p className="flex items-center gap-2 font-extrabold text-emerald-800 dark:text-emerald-300"><Calculator size={17} /> Petit exemple</p><p className="mt-1.5 leading-relaxed text-emerald-950 dark:text-emerald-100">{<V t={n.example} />}</p></div>
                      <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30"><p className="flex items-center gap-2 font-extrabold text-red-800 dark:text-red-300">⚠️ Piège à éviter</p><p className="mt-1.5 leading-relaxed text-red-950 dark:text-red-100">{<V t={n.piege} />}</p></div>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <button onClick={() => markCompris({ ...n, chapterId: chapter.id })} disabled={done} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold ${done ? "bg-emerald-500 text-white" : "bg-amber-500 text-stone-950 hover:bg-amber-400"}`}>{done ? <><Check size={17} /> Compris (+10 pts gagnés)</> : "✓ J'ai compris ! (+10 pts)"}</button>
                      <button onClick={() => { setView("profmode"); setTeachForm({ ...teachForm, notionId: n.id }); }} className="rounded-full border-2 border-stone-300 px-5 py-2.5 font-bold dark:border-stone-700">🎤 À moi d'expliquer cette notion</button>
                      <a href={wa(`⚡ ${chapter.num}.${i + 1} — ${n.title} : ${<V t={n.formula} />} | Exemple : ${<V t={n.example} />}`)} target="_blank" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 font-bold text-white"><MessageCircle size={16} /> WhatsApp</a>
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Exercices */}
            <section className="mt-12">
              <h3 className="flex items-center gap-2 text-2xl font-extrabold"><PenLine className="text-amber-600" /> Exercices corrigés pas à pas</h3>
              <p className="mt-1 text-stone-500">Révèle chaque étape une à une, comme si le prof écrivait au tableau.</p>
              <div className="mt-4 space-y-4">{chapter.exercices.map(ex => <ExerciceBlock key={ex.id} ex={ex} />)}</div>
            </section>

            {/* Quiz */}
            <section className="mt-12">
              <h3 className="flex items-center gap-2 text-2xl font-extrabold"><Target className="text-amber-600" /> Quiz du Chapitre {chapter.num}</h3>
              <p className="mt-1 text-stone-500">Réussis-le pour débloquer tes badges et voir tes points faibles se préciser.</p>
              <div className="mt-4"><QuizBlock chapter={chapter} onFinish={(s, t, d) => saveQuiz(chapter.id, "chapter", s, t, d)} /></div>
            </section>

            {/* Pose ta question */}
            <section className="mt-12 rounded-[1.75rem] border-2 border-amber-400 bg-amber-50 p-6 dark:bg-amber-950/20 sm:p-7">
              <h3 className="text-2xl font-extrabold">❓ Pose ta question ici</h3>
              <p className="mt-1 text-stone-600 dark:text-stone-300">Sur ce chapitre {chapter.num} — écris-la ou dis-la en vocal 🎤. +5 points par question posée.</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input value={questionText} onChange={e => setQuestionText(e.target.value)} onKeyDown={e => e.key === "Enter" && sendQuestion()} placeholder="Ex : Pourquoi le condensateur bloque le continu ?" className="flex-1 rounded-full border-2 border-amber-300 bg-white px-5 py-3 font-medium outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-900" />
                <button onClick={() => toggleMic(setQuestionText, setListening)} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-extrabold ${listening ? "bg-red-500 text-white" : "bg-stone-900 text-amber-300 dark:bg-amber-500 dark:text-stone-950"}`}>{listening ? <><span className="live-dot">●</span> Écoute… parle !</> : <><Mic size={18} /> Question en vocal</>}</button>
                <button onClick={sendQuestion} disabled={!questionText.trim()} className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 font-extrabold text-stone-950 disabled:opacity-40"><Send size={17} /> Envoyer</button>
              </div>
              <div className="mt-5 space-y-2.5">
                {(questionsMap[chapterId] || []).length === 0 ? <p className="text-sm text-stone-500">Aucune question pour l'instant sur ce chapitre — sois le premier à demander au prof !</p> :
                  (questionsMap[chapterId] || []).map((q: any) => (
                    <div key={q.id} className="rounded-2xl bg-white p-4 dark:bg-stone-900">
                      <p className="font-semibold">{q.text}</p>
                      <p className="mt-1 text-xs text-stone-400">{q.viaVocal ? "🎤 " : ""}— {q.name} • {q.createdAt ? new Date(q.createdAt).toLocaleString("fr-FR") : ""}</p>
                      {q.answer ? <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-950/40">🧑‍🏫 <strong>Le prof :</strong> {q.answer}</p> : <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400">⏳ En attente de la réponse du prof…</p>}
                    </div>))}
              </div>
            </section>
          </div>
        )}

        {/* ===== FICHES ===== */}
        {view === "fiches" && (
          <div className="pt-8">
            <h2 className="text-3xl font-extrabold">🗂️ Fiches de Révision</h2>
            <p className="mt-1 max-w-2xl text-stone-500">Toutes les formules du polycopié, sur une page par chapitre. Parfait la veille du devoir. Copie-les ou envoie-les-toi sur WhatsApp.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {CHAPTERS.map(ch => {
                const locked = !isUnlocked(ch.id);
                return <div key={ch.id} className="overflow-hidden rounded-3xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                  <div className="flex items-center gap-3 p-5 text-white" style={{ background: ch.color }}><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-lg font-extrabold">{ch.num}</span><div className="min-w-0 flex-1"><p className="truncate font-extrabold">{ch.title}</p><p className="text-xs opacity-80">{ch.fiche.length} formules essentielles</p></div>{locked && <Lock size={18} />}</div>
                  <ul className="space-y-2 p-5">
                    {locked ? <li className="text-sm font-semibold text-stone-400">🔒 Fiche débloquée avec le pack {packForChapter(ch.id).label} — 100 FCFA.</li> : ch.fiche.map(f => <li key={f} className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2 font-mono text-sm font-bold text-stone-800 dark:bg-amber-950/40 dark:text-amber-100"><span className="text-amber-600">▸</span>{<V t={f} />}</li>)}
                  </ul>
                  <div className="flex flex-wrap gap-2 px-5 pb-5">
                    {!locked && <><button onClick={() => { navigator.clipboard?.writeText(`FICHE CH${ch.num} — ${ch.title}\n` + ch.fiche.map(f => "• " + f).join("\n")); toast("📋 Fiche copiée !"); }} className="rounded-full bg-stone-900 px-4 py-2 text-sm font-bold text-amber-300 dark:bg-amber-500 dark:text-stone-950">Copier la fiche</button>
                      <a href={wa(`🗂️ FICHE CH${ch.num} — ${ch.title}\n` + ch.fiche.map(f => "• " + f).join("\n"))} target="_blank" className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white">WhatsApp</a>
                      <button onClick={() => goToChapter(ch.id)} className="rounded-full border border-stone-300 px-4 py-2 text-sm font-bold dark:border-stone-700">Réviser le chapitre</button></>}
                    {locked && <button onClick={() => setPayPack(packForChapter(ch.id))} className="rounded-full bg-amber-500 px-4 py-2 text-sm font-extrabold text-stone-950">Débloquer — 100 F</button>}
                  </div>
                </div>;
              })}
            </div>
          </div>
        )}

        {/* ===== EXERCICES ===== */}
        {view === "exercices" && (
          <div className="pt-8">
            <h2 className="text-3xl font-extrabold">✏️ Exercices Corrigés pas à pas</h2>
            <p className="mt-1 text-stone-500">16 exercices du niveau du polycopié, corrigés étape par étape. Filtre par chapitre :</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => setExoFilter("all")} className={`rounded-full px-4 py-2 text-sm font-bold ${exoFilter === "all" ? "bg-amber-500 text-stone-950" : "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"}`}>Tous</button>
              {CHAPTERS.map(ch => <button key={ch.id} onClick={() => setExoFilter(ch.id)} disabled={!isUnlocked(ch.id)} className={`rounded-full px-4 py-2 text-sm font-bold ${exoFilter === ch.id ? "bg-amber-500 text-stone-950" : "bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"} disabled:opacity-40`}>Ch.{ch.num} {!isUnlocked(ch.id) && "🔒"}</button>)}
            </div>
            <div className="mt-6 space-y-4">
              {CHAPTERS.filter(ch => exoFilter === "all" ? isUnlocked(ch.id) : ch.id === exoFilter).flatMap(ch => ch.exercices.map(ex => ({ ...ex, chNum: ch.num, chTitle: ch.title }))).map(ex => (
                <div key={ex.id}><p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Chapitre {ex.chNum} — {ex.chTitle}</p><ExerciceBlock ex={ex} /></div>
              ))}
              {exoFilter === "all" && <p className="rounded-2xl border border-dashed border-amber-400 p-4 text-center text-sm font-semibold text-stone-500">🔒 Les exercices des chapitres payants apparaissent ici après déblocage FedaPay (100 F / 2 chapitres).</p>}
            </div>
          </div>
        )}

        {/* ===== EXAMEN BLANC ===== */}
        {view === "examen" && (
          <div className="pt-8">
            <h2 className="flex items-center gap-2 text-3xl font-extrabold"><GraduationCap className="text-amber-600" size={34} /> Mode Examen Blanc</h2>
            <p className="mt-1 max-w-2xl text-stone-500">12 questions tirées de tous les chapitres débloqués, notées sur 20, en 15 minutes chrono — comme le vrai devoir. Tes erreurs alimentent « Mes points faibles ».</p>
            {examPhase === "idle" && (
              <div className="mt-6 rounded-[1.75rem] bg-stone-900 p-7 text-white dark:ring-1 dark:ring-amber-500/40">
                <div className="grid gap-4 text-center sm:grid-cols-3">{[["12", "questions mixtes"], ["15 min", "chrono"], ["/20", "note finale"]].map(([v, l]) => <div key={l} className="rounded-2xl bg-white/10 p-4"><p className="text-2xl font-extrabold text-amber-300">{v}</p><p className="text-sm opacity-70">{l}</p></div>)}</div>
                <button onClick={() => { const pool = EXAM_POOL.filter(q => isUnlocked(q.id.split("-")[0])); setExamQs(shuffle(pool).slice(0, 12)); setExamTime(15 * 60); setExamScore(null); setExamPhase("run"); }} className="mt-6 w-full rounded-full bg-amber-500 py-4 text-lg font-extrabold text-stone-950 hover:bg-amber-400">🎓 Commencer l'examen blanc</button>
                <p className="mt-3 text-center text-xs opacity-60">Astuce : débloque plus de chapitres pour un examen plus complet. Meilleur score actuel : {attempts.filter(a => a.kind === "exam").length ? Math.max(...attempts.filter(a => a.kind === "exam").map(a => Math.round(a.score / a.total * 20))) + "/20" : "—"}</p>
              </div>
            )}
            {examPhase === "run" && (
              <div className="mt-6">
                <div className="sticky top-36 z-20 mb-4 flex items-center justify-center gap-2 rounded-full bg-stone-900 py-3 font-mono text-lg font-extrabold text-amber-300 dark:bg-amber-500 dark:text-stone-950"><Timer /> {String(Math.floor(examTime / 60)).padStart(2, "0")}:{String(examTime % 60).padStart(2, "0")} {examTime < 60 && "— ⏰ dernière minute !"}</div>
                <QuizBlock examMode questions={examQs} onFinish={(s, t, d) => { setExamScore({ score: s, total: t }); setExamPhase("done"); saveQuiz("examen", "exam", s, t, d); }} />
              </div>
            )}
            {examPhase === "done" && examScore && (
              <div className="mt-6 rounded-[1.75rem] border-2 border-amber-400 bg-amber-50 p-7 text-center dark:bg-amber-950/20">
                <p className="text-5xl">{examScore.score / examScore.total >= 0.6 ? "🎓" : "💪"}</p>
                <p className="mt-2 text-3xl font-extrabold">Note : {Math.round(examScore.score / examScore.total * 20)}/20</p>
                <p className="mt-1 text-stone-500">{examScore.score / examScore.total >= 0.6 ? "Examen réussi ! Badge « Examen blanc réussi » débloqué." : "Pas encore validé — regarde tes points faibles et retente ta chance."}</p>
                <div className="mt-4 flex justify-center gap-2">
                  <button onClick={() => setExamPhase("idle")} className="rounded-full bg-amber-500 px-5 py-2.5 font-extrabold text-stone-950">Nouvel examen</button>
                  <button onClick={() => setView("faiblesses")} className="rounded-full border-2 border-stone-900 px-5 py-2.5 font-extrabold dark:border-amber-400">Voir mes points faibles</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== CLASSEMENT ===== */}
        {view === "classement" && (
          <div className="pt-8">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="flex items-center gap-2 text-3xl font-extrabold"><Trophy className="text-amber-600" size={32} /> Classement de la Salle</h2>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"><span className="live-dot h-2 w-2 rounded-full bg-emerald-500" /> EN DIRECT • mis à jour {lbUpdated || "…"}</span>
              <button onClick={loadLeaderboard} className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold dark:border-stone-700 dark:bg-stone-900"><RefreshCw size={13} /> Actualiser</button>
            </div>
            <p className="mt-1 max-w-2xl text-stone-500">Général, par chapitre et par quiz. Clique sur un élève pour voir le détail de chaque point gagné. Le classement se met à jour tout seul toutes les 5 secondes.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[["general", "🏆 Général"], ["chapter", "📚 Par chapitre"], ["quiz", "🎯 Par quiz"]].map(([s, l]) => <button key={s} onClick={() => { setLbScope(s); setLbOpenUser(null); setLbDetail(null); }} className={`rounded-full px-4 py-2 text-sm font-extrabold ${lbScope === s ? "bg-amber-500 text-stone-950" : "bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800"}`}>{l}</button>)}
              {lbScope !== "general" && <select value={lbChapter} onChange={e => setLbChapter(e.target.value)} className="rounded-full border-2 border-amber-400 bg-white px-4 py-2 text-sm font-bold dark:bg-stone-900">{CHAPTERS.map(c => <option key={c.id} value={c.id}>Chapitre {c.num} — {c.title}</option>)}</select>}
            </div>
            <div className="mt-5 overflow-hidden rounded-3xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
              {leaderboard.length === 0 ? <p className="p-8 text-center text-stone-400">Chargement du classement…</p> : leaderboard.map((r: any) => {
                const isMe = user && r.id === user.id; const medal = r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : r.rank === 3 ? "🥉" : `${r.rank}.`;
                const max = leaderboard[0]?.points || 1;
                return (
                  <div key={r.id} className={r.rank <= 3 ? "bg-amber-50/70 dark:bg-amber-950/20" : ""}>
                    <button onClick={() => { setLbOpenUser(lbOpenUser === r.id ? null : r.id); setLbDetail(null); }} className="flex w-full items-center gap-3 border-b border-stone-100 px-4 py-3 text-left transition hover:bg-amber-50 dark:border-stone-800 dark:hover:bg-stone-800 sm:px-5">
                      <span className="w-9 shrink-0 text-center text-lg font-extrabold">{medal}</span>
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${isMe ? "bg-amber-500 text-stone-950" : "bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200"}`}>{initials(r.name)}</span>
                      <span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-extrabold">{r.rank === 1 && <Crown size={15} className="shrink-0 text-amber-500" />}<span className="truncate">{r.name}</span>{isMe && <span className="shrink-0 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-stone-950">TOI</span>}</span><span className="block truncate text-xs text-stone-400">{r.badges?.join(" ")} • {r.quizzes} quiz • meilleur {r.bestPct}%</span></span>
                      <span className="hidden w-28 shrink-0 sm:block"><span className="block h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"><span className="block h-full bg-amber-500" style={{ width: Math.max(2, r.points / max * 100) + "%" }} /></span></span>
                      <span className="shrink-0 font-mono text-base font-extrabold">{r.points} pts</span>
                      <ChevronDown size={16} className={`shrink-0 text-stone-400 transition ${lbOpenUser === r.id ? "rotate-180" : ""}`} />
                    </button>
                    {lbOpenUser === r.id && (
                      <div className="border-b border-stone-100 bg-stone-50 px-5 py-4 dark:border-stone-800 dark:bg-stone-950/50">
                        <p className="text-sm font-extrabold">📋 Détail de chaque point gagné — {r.name}</p>
                        {lbScope !== "general" && <p className="text-xs text-stone-400">Vue {lbScope === "chapter" ? `Chapitre ${lbChapter.slice(2)}` : `Quiz ${lbChapter.slice(2)}`} : {r.points} pts dans ce périmètre.</p>}
                        <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
                          {lbDetail === null ? <p className="text-sm text-stone-400">Chargement du détail…</p> : lbDetail.length === 0 ? <p className="text-sm text-stone-400">Aucun point détaillé (copain de la salle pré-rempli).</p> :
                            lbDetail.map((l: any) => <div key={l.id} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 text-sm dark:bg-stone-900"><span>{l.reason} {l.chapterId && <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-200">{l.chapterId.toUpperCase()}</span>}</span><span className="shrink-0 font-mono font-extrabold text-emerald-600">+{l.points}</span></div>)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-center text-xs text-stone-400">💡 Gagne des points : notion comprise +10 • bonne réponse au quiz +10 • question +5 • explication « Deviens le prof » jusqu'à +50 • pack débloqué +30</p>
          </div>
        )}

        {/* ===== POINTS FAIBLES + PROF ===== */}
        {view === "faiblesses" && (
          <div className="pt-8">
            <h2 className="flex items-center gap-2 text-3xl font-extrabold"><Target className="text-red-500" size={32} /> Tes points faibles</h2>
            <p className="mt-1 max-w-2xl text-stone-500">Calculés automatiquement à partir de tes réponses aux quiz et à l'examen blanc. Le prof te connaît : voici ce qu'il te conseille.</p>
            <div className="mt-5 flex flex-col gap-4 rounded-[1.75rem] bg-stone-900 p-6 text-white sm:flex-row sm:items-center dark:ring-1 dark:ring-amber-500/40">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-amber-500 text-3xl">🧑‍🏫</div>
              <div className="flex-1"><p className="text-xs font-bold uppercase tracking-wider text-amber-400">Le Prof qui te connaît — {user?.name?.split(" ")[0] || "élève GEI"}</p><p className="mt-1 leading-relaxed">{profMsg}</p></div>
              <button onClick={() => speak(profMsg)} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-stone-950"><Volume2 size={16} /> Écouter</button>
            </div>
            {topicStats.length === 0 ? (
              <div className="mt-6 rounded-3xl border-2 border-dashed border-amber-400 bg-amber-50 p-8 text-center dark:bg-amber-950/20">
                <p className="text-4xl">🎯</p><p className="mt-2 text-lg font-extrabold">Pas encore de diagnostic</p>
                <p className="mx-auto mt-1 max-w-md text-stone-500">Fais un quiz de chapitre (gratuit, Chapitres 1 & 2) et je repèrerai précisément tes points faibles, notion par notion.</p>
                <button onClick={() => goToChapter("ch1")} className="mt-4 rounded-full bg-amber-500 px-6 py-3 font-extrabold text-stone-950">Faire le quiz du Chapitre 1</button>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {topicStats.map(t => {
                  const related = ALL_NOTIONS.find(n => n.topics.includes(t.topic));
                  const col = t.pct >= 80 ? "bg-emerald-500" : t.pct >= 50 ? "bg-amber-500" : "bg-red-500";
                  return <div key={t.topic} className="rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
                    <div className="flex items-center justify-between gap-2"><p className="font-extrabold">{t.topic}</p><span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white ${col}`}>{t.pct}%</span></div>
                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800"><div className={`h-full ${col} transition-all`} style={{ width: t.pct + "%" }} /></div>
                    <p className="mt-2 text-sm text-stone-500">{t.correct}/{t.total} bonnes réponses {t.pct >= 80 ? "• ✅ Maîtrisé" : t.pct >= 50 ? "• ⚠️ À consolider" : "• 🔴 À retravailler en priorité"}</p>
                    {related && t.pct < 80 && <button onClick={() => goToChapter(related.chapterId, related.id)} className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-extrabold text-stone-950">Revoir la notion : {related.title} →</button>}
                  </div>;
                })}
              </div>
            )}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-stone-200 bg-white p-5 text-center dark:border-stone-800 dark:bg-stone-900"><p className="text-3xl font-extrabold text-amber-600">{completed.length}/{ALL_NOTIONS.length}</p><p className="mt-1 text-sm font-semibold text-stone-500">notions comprises</p></div>
              <div className="rounded-3xl border border-stone-200 bg-white p-5 text-center dark:border-stone-800 dark:bg-stone-900"><p className="text-3xl font-extrabold text-amber-600">{attempts.length}</p><p className="mt-1 text-sm font-semibold text-stone-500">quiz & examens terminés</p></div>
              <div className="rounded-3xl border border-stone-200 bg-white p-5 text-center dark:border-stone-800 dark:bg-stone-900"><p className="text-3xl font-extrabold text-amber-600">{earnedBadges.size}/{BADGES.length}</p><p className="mt-1 text-sm font-semibold text-stone-500">badges débloqués</p></div>
            </div>
          </div>
        )}

        {/* ===== DEVIENS LE PROF ===== */}
        {view === "profmode" && (
          <div className="pt-8">
            <h2 className="flex items-center gap-2 text-3xl font-extrabold"><Mic className="text-amber-600" size={32} /> Mode « Toi tu deviens le prof »</h2>
            <p className="mt-1 max-w-2xl text-stone-500">Le meilleur moyen de maîtriser une notion : l'expliquer aux autres avec tes mots. Écris ton explication (ou dicte-la en vocal) — jusqu'à <strong>+50 points</strong> selon la qualité.</p>
            <div className="mt-6 grid gap-6 lg:grid-cols-5">
              <div className="rounded-[1.75rem] border-2 border-amber-400 bg-white p-6 dark:bg-stone-900 lg:col-span-2">
                <label className="text-sm font-extrabold">1. Choisis la notion à expliquer</label>
                <select value={teachForm.notionId} onChange={e => setTeachForm({ ...teachForm, notionId: e.target.value })} className="mt-2 w-full rounded-xl border-2 border-stone-200 bg-white px-3 py-2.5 font-medium dark:border-stone-700 dark:bg-stone-900">
                  {CHAPTERS.map(c => <optgroup key={c.id} label={`Chapitre ${c.num} — ${c.title}`}>{c.notions.map(n => <option key={n.id} value={n.id}>{n.title}</option>)}</optgroup>)}
                </select>
                <label className="mt-4 block text-sm font-extrabold">2. Ton titre accrocheur</label>
                <input value={teachForm.title} onChange={e => setTeachForm({ ...teachForm, title: e.target.value })} placeholder="Ex : Le condensateur, c'est un ballon !" className="mt-2 w-full rounded-xl border-2 border-stone-200 px-3 py-2.5 font-medium outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />
                <label className="mt-4 block text-sm font-extrabold">3. Explique comme à un ami (écris ou parle 🎤)</label>
                <textarea value={teachForm.content} onChange={e => setTeachForm({ ...teachForm, content: e.target.value })} rows={7} placeholder="Imagine que tu expliques à un copain de classe qui n'a rien compris… donne un exemple de la vie réelle !" className="mt-2 w-full rounded-xl border-2 border-stone-200 px-3 py-2.5 leading-relaxed outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />
                <div className="mt-2 flex items-center justify-between text-xs font-semibold text-stone-400"><span>{teachForm.content.length} caractères {teachForm.content.length >= 300 ? "• 🏆 niveau +50 pts" : teachForm.content.length >= 150 ? "• +35 pts" : teachForm.content.length >= 60 ? "• +20 pts" : "• +10 pts"}</span></div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => toggleMic(t => setTeachForm(f => ({ ...f, content: (f.content + " " + t).trim() })), setTeachListening, true, teachForm.content)} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-extrabold ${teachListening ? "bg-red-500 text-white" : "bg-stone-900 text-amber-300 dark:bg-amber-500 dark:text-stone-950"}`}><Mic size={16} /> {teachListening ? "● Écoute…" : "Dicter en vocal"}</button>
                  <button onClick={submitTeach} className="flex-1 rounded-full bg-amber-500 px-4 py-2.5 font-extrabold text-stone-950 hover:bg-amber-400">Publier mon explication 🎤</button>
                </div>
              </div>
              <div className="lg:col-span-3">
                <h3 className="text-xl font-extrabold">🏫 Le mur de la salle — les explications des copains</h3>
                <div className="mt-4 space-y-4">
                  {teachPosts.length === 0 ? <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-stone-400">Aucune explication pour l'instant. Sois le premier prof de la salle !</p> :
                    teachPosts.map((p: any) => {
                      const notion = ALL_NOTIONS.find(n => n.id === p.notionId);
                      return <article key={p.id} className="rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
                        <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-stone-950">{initials(p.authorName || "?")}</span><div className="min-w-0 flex-1"><p className="truncate font-extrabold">{p.title}</p><p className="text-xs text-stone-400">{p.authorName} • {notion ? `Ch.${notion.chapterNum} — ${notion.title}` : ""} • +{p.pointsAwarded} pts gagnés</p></div>
                          <button onClick={() => likePost(p)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold ${liked.includes(p.id) ? "bg-red-500 text-white" : "bg-red-50 text-red-600 dark:bg-red-950/40"}`}><Heart size={15} fill={liked.includes(p.id) ? "currentColor" : "none"} /> {p.likes || 0}</button></div>
                        <p className="mt-3 leading-relaxed text-stone-700 dark:text-stone-200">{p.content}</p>
                        <div className="mt-3 flex gap-2"><button onClick={() => speak(p.content)} className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-extrabold text-amber-900 dark:bg-amber-950 dark:text-amber-200"><Volume2 size={13} /> Écouter</button>
                          <a href={wa(`🎤 ${p.authorName} explique : ${p.title}\n${p.content}`)} target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white"><MessageCircle size={13} /> WhatsApp</a>
                          {notion && <button onClick={() => goToChapter(notion.chapterId, notion.id)} className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-bold dark:border-stone-700">Voir la notion officielle</button>}</div>
                      </article>;
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== RESSOURCES DU POLYCOPIÉ ===== */}
        {view === "ressources" && (
          <div className="pt-8">
            <h2 className="flex items-center gap-2 text-3xl font-extrabold"><BookOpen className="text-amber-600" size={32} /> Ressources supplémentaires</h2>
            <p className="mt-1 max-w-3xl leading-relaxed text-stone-500">Page « Ressources supplémentaires » de ton polycopié (facultatif) : les meilleurs ouvrages et ressources en ligne pour approfondir l'analyse vectorielle, l'électrostatique et l'électrocinétique.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                { icon: "📕", t: "J.-P. Pérez, R. Carles, R. Fleckinger — Électromagnétisme : fondements et applications, Dunod", d: "Le complément complet du Chapitre 2 (électrostatique) et du Chapitre 1 (analyse vectorielle) : tous les opérateurs avec les trois systèmes de coordonnées.", tag: "Électromagnétisme" },
                { icon: "📘", t: "H. Glé, J.-P. Sarmant — Électromagnétisme (tome 1), Tec & Doc — Lavoisier", d: "Approfondissement pas à pas de l'analyse vectorielle et des champs électrostatiques.", tag: "Analyse vectorielle" },
                { icon: "📙", t: "R. Feynman, R. Leighton, M. Sands — Le cours de physique de Feynman : électromagnétisme, Dunod", d: "La référence intuitive : pourquoi ∇, pourquoi les champs, avec les dérivées partielles expliquées simplement.", tag: "Intuition" },
                { icon: "📗", t: "D. Halliday, R. Resnick, J. Walker — Physique 2 : électricité et magnétisme, Dunod", d: "Exercices progressifs corrigés — parfait avant l'auto-évaluation et le devoir.", tag: "Exercices" },
                { icon: "📓", t: "M. R. Spiegel — Analyse vectorielle (Collection Schaum), McGraw-Hill", d: "300+ problèmes corrigés d'algèbre et d'analyse vectorielle : produit scalaire/vectoriel, gradient, divergence, rotationnel, Stokes et Green-Ostrogradsky.", tag: "Problèmes corrigés" },
                { icon: "🔗", t: "MIT OpenCourseWare 8.02 — Electricity and Magnetism (ocw.mit.edu)", d: "Cours vidéo complet : charges et champs, en anglais.", tag: "Vidéo (anglais)", url: "https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-fall-2019/pages/syllabus/" },
                { icon: "🔗", t: "Feynman Lectures on Physics (feynmanlectures.caltech.edu, vol. II)", d: "Le texte original de Feynman, gratuit en ligne, chapitre par chapitre.", tag: "Texte intégral", url: "https://www.feynmanlectures.caltech.edu/II_toc.html" },
                { icon: "🎮", t: "PhET de l'Université du Colorado — Charges et champs & Kit de construction de circuits", d: "Simulations interactives : visualise les lignes de champ, déplace les charges, construis des circuits en vrai.", tag: "Simulations interactives", url: "https://phet.colorado.edu" },
              ].map((r, i) => (
                <div key={i} className="rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
                  <div className="flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-2xl dark:bg-amber-950">{r.icon}</span><span className="rounded-full bg-stone-900 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-amber-300 dark:bg-amber-500 dark:text-stone-950">{r.tag}</span>{r.url && <a href={r.url} target="_blank" className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-stone-950 hover:bg-amber-400">Ouvrir →</a>}</div>
                  <p className="mt-3 font-extrabold leading-snug">{r.t}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{r.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-semibold text-amber-200 dark:bg-amber-500 dark:text-stone-950">🎯 Stratégie avant le devoir : (1) fais l'auto-évaluation du Chapitre 6 (6 questions, les réponses sont dans l'exercice ch6-e4 du site), (2) relis la fiche du chapitre, (3) refais le quiz, (4) tente l'examen blanc. Si tu bloques, demande au prof via « Pose ta question ici » ou dicte-la en vocal 🎤.</p>
          </div>
        )}

        {/* ===== MON POLYCOPIÉ ===== */}
        {view === "polycopie" && (
          <div className="pt-8">
            <h2 className="flex items-center gap-2 text-3xl font-extrabold"><Camera className="text-amber-600" size={32} /> Envoie-moi ton polycopié 📸</h2>
            <p className="mt-2 max-w-3xl leading-relaxed text-stone-600 dark:text-stone-300">C'est à partir de <strong>tes vraies pages</strong> que je construis le site : je lis chaque chapitre de ton polycopié d'Électricité Générale, puis je le <strong>recrée en beaux schémas propres</strong> (jamais les photos floues sur le site), avec l'explication simple, la formule et l'exemple pour chaque notion.</p>

            <div className="mt-5 grid gap-3 rounded-3xl border-2 border-amber-400 bg-amber-50 p-5 dark:bg-amber-950/20 sm:grid-cols-3">
              {[["1️⃣ Une page par photo", "Cadre bien droit, tout le texte visible, pas de doigt ni d'ombre. La lumière du jour aide beaucoup !"], ["2️⃣ Dans l'ordre", "Envoie les pages dans l'ordre du polycopié et dis-moi les numéros (ex : « pages 1 à 6 »). 5 à 10 pages à la fois, c'est parfait."], ["3️⃣ Dis-moi le chapitre", "Choisis le chapitre concerné ci-dessous (ou « Sommaire / Couverture » pour la première série)."]].map(([t, d]) => (
                <div key={t} className="rounded-2xl bg-white p-4 dark:bg-stone-900"><p className="font-extrabold">{t}</p><p className="mt-1 text-sm leading-relaxed text-stone-500">{d}</p></div>
              ))}
            </div>
            <p className="mt-3 rounded-2xl bg-stone-900 px-5 py-3 text-sm font-semibold text-amber-200 dark:bg-amber-500 dark:text-stone-950">💬 Tu peux aussi joindre tes photos directement dans la conversation ici — dis simplement « voici le chapitre X, pages … » et je m'occupe du reste. Connecté avec Google = <strong>+15 points</strong> par envoi !</p>

            {/* Suivi pas à pas */}
            <div className="mt-5 rounded-3xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold">🗺️ Notre avancée, pas à pas</h3>
                <span className="ml-auto rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-stone-950">{polyList.length} page(s) reçue(s)</span>
              </div>
              <p className="mt-1 text-sm text-stone-500">Tu envoies une étape → je crée le chapitre correspondant sur le site → on passe à l'étape suivante. ✅ = pages reçues pour cette étape.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[{ label: "Couverture / Sommaire", key: "Couverture" }, ...CHAPTERS.map(c => ({ label: `Ch.${c.num} ${c.title}`, key: `Chapitre ${c.num}` }))].map((s, i) => {
                  const count = polyList.filter((u: any) => String(u.chapterLabel || "").includes(s.key)).length;
                  const done = count > 0;
                  return <span key={s.label} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold ${done ? "bg-emerald-500 text-white" : i === 0 && polyList.length === 0 ? "bg-amber-500 text-stone-950" : "bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400"}`}>{done ? "✅" : `${i + 1}.`} {s.label}{done ? ` • ${count} p.` : ""}</span>;
                })}
              </div>
              <p className="mt-3 text-sm font-semibold text-amber-700 dark:text-amber-300">👉 Prochaine étape attendue : {polyList.length === 0 ? "les photos de la couverture / du sommaire (ou directement le Chapitre 1)." : "la suite des pages, dans l'ordre — dis-moi « étape suivante » quand tu es prêt."}</p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
              <div className="rounded-[1.75rem] border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 lg:col-span-2">
                <label className="text-sm font-extrabold">Ton nom</label>
                <input value={polyForm.name} onChange={e => setPolyForm({ ...polyForm, name: e.target.value })} placeholder="Ex : Aïcha M." className="mt-2 w-full rounded-xl border-2 border-stone-200 px-4 py-2.5 font-medium outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />
                <label className="mt-4 block text-sm font-extrabold">Chapitre concerné par ces pages</label>
                <select value={polyForm.chapterLabel} onChange={e => setPolyForm({ ...polyForm, chapterLabel: e.target.value })} className="mt-2 w-full rounded-xl border-2 border-stone-200 bg-white px-3 py-2.5 font-medium dark:border-stone-700 dark:bg-stone-900">
                  <option>Couverture / Sommaire</option>
                  {CHAPTERS.map(c => <option key={c.id}>{`Chapitre ${c.num} — ${c.title}`}</option>)}
                  <option>Autre / Je ne sais pas encore</option>
                </select>
                <label className="mt-4 block text-sm font-extrabold">Numéros de pages <span className="font-semibold text-stone-400">(optionnel)</span></label>
                <input value={polyForm.pages} onChange={e => setPolyForm({ ...polyForm, pages: e.target.value })} placeholder="Ex : pages 12 à 18" className="mt-2 w-full rounded-xl border-2 border-stone-200 px-4 py-2.5 font-medium outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />
                <label className="mt-4 block text-sm font-extrabold">Précision pour le prof <span className="font-semibold text-stone-400">(optionnel)</span></label>
                <textarea value={polyForm.note} onChange={e => setPolyForm({ ...polyForm, note: e.target.value })} rows={3} placeholder="Ex : ce chapitre parle des condensateurs, insister sur les exercices pages 16-17…" className="mt-2 w-full rounded-xl border-2 border-stone-200 px-4 py-2.5 leading-relaxed outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />

                <div onDragOver={e => { e.preventDefault(); setPolyDrag(true); }} onDragLeave={() => setPolyDrag(false)} onDrop={e => { e.preventDefault(); setPolyDrag(false); onPolyFiles(e.dataTransfer.files); }} className={`mt-5 rounded-3xl border-2 border-dashed p-6 text-center transition ${polyDrag ? "border-amber-500 bg-amber-50 dark:bg-amber-950/40" : "border-amber-300 dark:border-stone-700"}`}>
                  <Camera className="mx-auto text-amber-600" size={36} />
                  <p className="mt-2 font-extrabold">Glisse tes photos de pages ici</p>
                  <p className="text-sm text-stone-400">ou</p>
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 font-extrabold text-stone-950 hover:bg-amber-400">
                    <Upload size={17} /> Choisir mes photos / PDF
                    <input type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={e => { if (e.target.files) onPolyFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                  <p className="mt-2 text-[11px] text-stone-400">JPG, PNG ou PDF • les photos sont compressées automatiquement (nettes mais légères) • 20 pages max par envoi</p>
                  {polyBusy && <p className="mt-2 animate-pulse font-bold text-amber-700">⏳ Préparation des pages…</p>}
                </div>

                {polyFiles.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-extrabold">Aperçu avant envoi ({polyFiles.length} page(s))</p>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                      {polyFiles.map((f, i) => (
                        <div key={i} className="group relative overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700">
                          {f.mimeType.startsWith("image") ? <img src={f.dataUrl} alt={f.fileName} className="aspect-[3/4] w-full object-cover" /> : <div className="flex aspect-[3/4] items-center justify-center bg-red-50 p-1 text-center text-[10px] font-extrabold text-red-700 dark:bg-red-950">📄 PDF<br />{f.fileName}</div>}
                          <button onClick={() => setPolyFiles(polyFiles.filter((_, j) => j !== i))} title="Retirer" className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900 text-white opacity-0 transition group-hover:opacity-100"><X size={13} /></button>
                          <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white">p.{i + 1}</span>
                        </div>
                      ))}
                    </div>
                    <button onClick={sendPolycopie} disabled={polyBusy} className="mt-4 w-full rounded-full bg-amber-500 py-3.5 font-extrabold text-stone-950 hover:bg-amber-400 disabled:opacity-50">📤 Envoyer mon polycopié au prof (+15 pts)</button>
                  </div>
                )}
              </div>

              <div className="lg:col-span-3">
                <div className="flex items-center justify-between"><h3 className="text-xl font-extrabold">📥 Pages déjà reçues</h3><button onClick={loadPolycopie} className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold dark:border-stone-700 dark:bg-stone-900"><RefreshCw size={13} /> Actualiser</button></div>
                {polyList.length === 0 ? (
                  <div className="mt-4 rounded-3xl border-2 border-dashed border-stone-300 p-10 text-center dark:border-stone-700">
                    <p className="text-5xl">📸</p><p className="mt-3 text-lg font-extrabold">Aucune page reçue pour l'instant</p>
                    <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">Envoie ta première série de photos — commence par la couverture/sommaire, puis le Chapitre 1. Je transformerai chaque page en explication simple + beau schéma.</p>
                  </div>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {polyList.map((u: any) => (
                      <article key={u.id} className="overflow-hidden rounded-3xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
                        {u.mimeType?.startsWith("image") && u.dataUrl ? <img src={u.dataUrl} alt={u.fileName} className="h-44 w-full cursor-pointer object-cover" onClick={() => window.open(u.dataUrl, "_blank")} title="Cliquer pour voir en grand" /> : <div className="flex h-24 items-center justify-center bg-red-50 text-3xl dark:bg-red-950/40">📄</div>}
                        <div className="p-4">
                          <p className="truncate font-extrabold">{u.chapterLabel}</p>
                          <p className="mt-0.5 truncate text-xs text-stone-400">{u.fileName} {u.pageLabel ? `• ${u.pageLabel}` : ""} • par {u.authorName}</p>
                          {u.note && <p className="mt-1.5 text-sm text-stone-500">« {u.note} »</p>}
                          <div className="mt-2 flex items-center justify-between">
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${u.status === "integre" ? "bg-emerald-500 text-white" : u.status === "en_recreation" ? "bg-amber-500 text-stone-950" : "bg-stone-900 text-amber-300 dark:bg-amber-500 dark:text-stone-950"}`}>{u.status === "integre" ? "✅ Intégré au site" : u.status === "en_recreation" ? "✏️ Recréation en cours…" : "📥 Reçu — en attente"}</span>
                            <span className="text-[11px] font-semibold text-stone-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("fr-FR") : ""}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
                <div className="mt-5 rounded-3xl bg-stone-900 p-5 text-white dark:ring-1 dark:ring-amber-500/40">
                  <p className="font-extrabold text-amber-300">🔄 Ce qui se passe ensuite</p>
                  <p className="mt-1.5 text-sm leading-relaxed opacity-85">1) Je lis tes pages → 2) je recrée chaque notion en <strong>explication simple + formule + beau schéma propre + exemple</strong> → 3) j'ajoute quiz, exercices corrigés et fiche de révision du chapitre → 4) le chapitre apparaît dans ton parcours, dans l'ordre de ton polycopié. Les photos, elles, restent privées : elles ne sont jamais affichées aux élèves.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-amber-200 bg-white py-8 dark:border-stone-800 dark:bg-stone-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 text-center">
          <p className="flex items-center gap-2 font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-stone-950"><Zap size={16} /></span> GEI Expliqué — Électricité Générale, 1ère année IT</p>
          <p className="max-w-xl text-sm text-stone-500">Conçu à partir du polycopié du cours, recréé en schémas propres. Chapitres 1 & 2 gratuits • 100 FCFA via FedaPay pour 2 chapitres, débloqués pour toujours.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <a href={wa("⚡ GEI Expliqué — viens réviser l'électricité générale avec moi !")} target="_blank" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"><MessageCircle size={15} /> Partager sur WhatsApp</a>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-500 dark:bg-stone-900"><ShieldCheck size={15} /> Paiement sécurisé FedaPay</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-500 dark:bg-stone-900">{offline ? <WifiOff size={15} /> : <Wifi size={15} />} {offline ? "Hors connexion" : "En ligne"}</span>
          </div>
        </div>
      </footer>

      {/* ===== LOGIN GOOGLE ===== */}
      {loginOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" onClick={() => setLoginOpen(false)}>
          <div className="animate-pop w-full max-w-md rounded-[1.75rem] bg-white p-7 dark:bg-stone-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between"><div><h3 className="text-2xl font-extrabold">Connexion Google</h3><p className="mt-1 text-sm text-stone-500">Retrouve tes points, badges, déblocages et ta place dans le classement — partout.</p></div><button onClick={() => setLoginOpen(false)}><X /></button></div>
            <button onClick={() => login("Étudiant GEI", "etudiant.gei@gmail.com")} className="mt-5 flex w-full items-center justify-center gap-3 rounded-full border-2 border-stone-200 py-3 font-extrabold transition hover:border-amber-500 dark:border-stone-700">
              <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>
              Continuer avec Google
            </button>
            <div className="my-5 flex items-center gap-3 text-xs font-bold text-stone-400"><span className="h-px flex-1 bg-stone-200 dark:bg-stone-800" /> OU AVEC TON COMPTE GMAIL<span className="h-px flex-1 bg-stone-200 dark:bg-stone-800" /></div>
            <input value={loginForm.name} onChange={e => setLoginForm({ ...loginForm, name: e.target.value })} placeholder="Ton nom (ex : Aïcha M.)" className="w-full rounded-xl border-2 border-stone-200 px-4 py-3 font-medium outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />
            <input value={loginForm.email} onChange={e => setLoginForm({ ...loginForm, email: e.target.value })} placeholder="ton.email@gmail.com" type="email" className="mt-2 w-full rounded-xl border-2 border-stone-200 px-4 py-3 font-medium outline-none focus:border-amber-500 dark:border-stone-700 dark:bg-stone-950" />
            <button onClick={() => login(loginForm.name, loginForm.email)} className="mt-4 w-full rounded-full bg-amber-500 py-3.5 font-extrabold text-stone-950 hover:bg-amber-400">Se connecter / Créer mon compte (+20 pts 🎁)</button>
            {demoUsers.length > 0 && <div className="mt-5"><p className="text-xs font-bold uppercase tracking-wider text-stone-400">Comptes de démo de la salle (un clic)</p><div className="mt-2 flex flex-wrap gap-1.5">{demoUsers.map(u => <button key={u.id} onClick={() => login(u.name, u.email)} className="rounded-full bg-stone-100 px-3 py-1.5 text-xs font-bold dark:bg-stone-800">{u.name} • {u.points} pts</button>)}</div></div>}
            <p className="mt-4 text-center text-[11px] text-stone-400">🔒 En production : branche tes identifiants OAuth Google (variables d'env.). Aucun mot de passe stocké ici.</p>
          </div>
        </div>
      )}

      {/* ===== PROFIL ===== */}
      {profileOpen && user && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" onClick={() => setProfileOpen(false)}>
          <div className="animate-pop max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] bg-white p-7 dark:bg-stone-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-lg font-extrabold text-stone-950">{initials(user.name)}</span><div><p className="text-xl font-extrabold">{user.name}</p><p className="text-sm text-stone-400">{user.email}</p></div></div><button onClick={() => setProfileOpen(false)}><X /></button></div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">{[[`${myPoints}`, "points"], [`${completed.length}/${ALL_NOTIONS.length}`, "notions"], [`${earnedBadges.size}`, "badges"]].map(([v, l]) => <div key={l} className="rounded-2xl bg-amber-50 p-3 dark:bg-amber-950/40"><p className="text-xl font-extrabold text-amber-700 dark:text-amber-300">{v}</p><p className="text-[11px] font-semibold text-stone-400">{l}</p></div>)}</div>
            <h4 className="mt-6 flex items-center gap-2 font-extrabold"><Award className="text-amber-600" /> Mes badges</h4>
            <div className="mt-2 grid grid-cols-2 gap-2">{BADGES.map(b => { const got = earnedBadges.has(b.id); return <div key={b.id} className={`rounded-2xl border-2 p-3 ${got ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30" : "border-stone-150 border-stone-200 opacity-45 dark:border-stone-800"}`}><p className="text-2xl">{got ? b.icon : "🔒"}</p><p className="mt-1 text-sm font-extrabold">{b.name}</p><p className="text-[11px] text-stone-400">{b.desc}</p></div>; })}</div>
            <h4 className="mt-6 font-extrabold">📚 Chapitres débloqués</h4>
            <div className="mt-2 flex flex-wrap gap-1.5">{CHAPTERS.map(c => <span key={c.id} className={`rounded-full px-3 py-1 text-xs font-bold ${isUnlocked(c.id) ? "bg-emerald-500 text-white" : "bg-stone-200 text-stone-500 dark:bg-stone-800"}`}>Ch.{c.num} {isUnlocked(c.id) ? "✓" : "🔒"}</span>)}</div>
            <h4 className="mt-6 font-extrabold">📋 Historique de mes points</h4>
            <div className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">{logs.slice(0, 30).map((l, i) => <div key={i} className="flex justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2 text-sm dark:bg-stone-950"><span>{l.reason}</span><span className="font-mono font-extrabold text-emerald-600">+{l.points}</span></div>)}{logs.length === 0 && <p className="text-sm text-stone-400">Aucun point pour l'instant — commence le Chapitre 1 !</p>}</div>
            <div className="mt-6 flex gap-2">
              <button onClick={() => { setView("classement"); setProfileOpen(false); }} className="flex-1 rounded-full bg-stone-900 py-3 font-extrabold text-amber-300 dark:bg-amber-500 dark:text-stone-950">🏆 Voir le classement</button>
              <button onClick={() => { localStorage.removeItem("gei_user"); setUser(null); setProfileOpen(false); toast("👋 À plus ! Tes progrès restent sur cet appareil."); }} className="rounded-full border-2 border-stone-200 px-5 py-3 font-bold dark:border-stone-700">Déconnexion</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== FEDAPAY (lien direct uniquement) ===== */}
      {payPack && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onClick={() => setPayPack(null)}>
          <div className="animate-pop w-full max-w-md overflow-hidden rounded-[1.75rem] bg-white dark:bg-stone-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between bg-stone-900 px-6 py-4 text-white">
              <div><p className="text-xl font-extrabold">Feda<span className="text-amber-400">Pay</span></p><p className="text-[11px] opacity-60">Paiement sécurisé • MTN MoMo • Moov Money • Carte bancaire</p></div>
              <button onClick={() => setPayPack(null)} aria-label="Fermer"><X /></button>
            </div>
            <div className="p-6 text-center">
              <div className="rounded-2xl bg-amber-50 p-5 dark:bg-amber-950/40">
                <p className="text-sm font-bold text-amber-800 dark:text-amber-300">{payPack.label}</p>
                <p className="mt-1 text-5xl font-extrabold tracking-tight">100 <span className="text-xl">FCFA</span></p>
                <p className="mt-1 text-xs font-semibold text-stone-500">2 chapitres débloqués <strong>pour toujours</strong> — explications complètes du cours, schémas propres, exercices corrigés, quiz, fiches de révision</p>
              </div>
              <button onClick={openFedaPayLink} className="mt-5 w-full rounded-full bg-amber-500 py-4 text-xl font-extrabold text-stone-950 shadow-lg shadow-amber-500/30 transition hover:scale-[1.01] hover:bg-amber-400">💳 Payer — 100 FCFA</button>
              <p className="mt-2 text-[11px] leading-relaxed text-stone-400">Un seul clic : ton lien FedaPay s'ouvre dans un nouvel onglet. Paie avec MTN MoMo, Moov Money ou ta carte — sur le site sécurisé de FedaPay.</p>
              <p className="mt-3 text-[12px] leading-relaxed text-stone-500"><strong>Après ton paiement</strong>, FedaPay te ramène <strong>automatiquement sur le site</strong> : tes 2 chapitres s'ouvrent <strong>pour toujours</strong>. Rien d'autre à faire.</p>
              {!user && <button onClick={() => { setPayPack(null); openLogin(); }} className="mt-3 w-full rounded-full border-2 border-stone-900 py-2.5 text-sm font-extrabold dark:border-amber-400 dark:text-amber-300">Se connecter avec Google d'abord (recommandé)</button>}
            </div>
          </div>
        </div>
      )}

      {/* toasts */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4">
        {toasts.map(t => <div key={t.id} className="animate-pop pointer-events-auto w-full rounded-2xl bg-stone-900 px-5 py-3.5 text-center font-bold text-amber-300 shadow-2xl dark:bg-amber-500 dark:text-stone-950">{t.msg}</div>)}
      </div>
    </div>
  );
}
