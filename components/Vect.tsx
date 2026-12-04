"use client";
import type { ReactNode } from "react";

/**
 * Transforme le texte du cours en texte riche :
 * - tout jeton suivi de la flèche combinante U+20D7 (ex : "E⃗", "OM⃗", "dS⃗", "dl⃗", "τ⃗", "∇⃗")
 *   devient <span class="vec">jeton</span>, avec une flèche dessinée AU-DESSUS du jeton entier ;
 * - les chapeaux de vecteurs unitaires (û, Â, B̂, Ê, Ô…) sont convertis en la même flèche.
 */
export default function V({ t }: { t?: string | null }) {
  if (!t) return null;
  const src = t.replace(/d̂p/g, "dp");
  const out: ReactNode[] = [];
  // lettres latines (avec accents/décorations) + ∇ (nabla) + chiffres d'indices unicode
  const re = /([∇A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ₀-₉ᵢⱼₖₙₗₘ]*)\u20D7|(?:[ÂÊÔÛâêôû]|B̂|Ĉ|D̂|F̂|Ĥ|L̂|N̂|P̂|R̂|Ŝ|T̂|V̂|X̂|Ẑ)/g;
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  const strip = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f\u20D7]/g, "");
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(src.slice(last, m.index));
    const tok = m[0];
    if (tok.includes("\u20D7")) out.push(<span key={k++} className="vec">{tok.replace(/\u20D7/g, "")}</span>);
    else out.push(<span key={k++} className="vec">{strip(tok)}</span>);
    last = m.index + tok.length;
  }
  if (last < src.length) out.push(src.slice(last));
  return <>{out}</>;
}
