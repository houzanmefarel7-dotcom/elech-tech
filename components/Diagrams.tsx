"use client";
// Schémas recréés proprement en SVG (pas de photos du polycopié)
const B = "#1C1917"; const A = "#F59E0B"; const E = "#059669"; const R = "#DC2626"; const S = "#78716C";
const Label = ({ x, y, t, c = B, s = 12, a = "middle", w = 700 }: any) => <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontWeight={w} fontFamily="ui-sans-serif,system-ui">{t}</text>;

function Wire({ d }: { d: string }) { return <path d={d} fill="none" stroke={B} strokeWidth={2.5} />; }
function Resistor({ x, y, vertical = false }: any) {
  if (vertical) return <g><rect x={x - 9} y={y} width={18} height={52} rx={4} fill="#FEF3C7" stroke={B} strokeWidth={2} /><path d={`M${x} ${y+8} v36`} stroke={A} strokeWidth={3} /></g>;
  return <g><rect x={x} y={y - 10} width={64} height={20} rx={4} fill="#FEF3C7" stroke={B} strokeWidth={2} /><path d={`M${x+10} ${y} v20 M${x+22} ${y} v20 M${x+34} ${y} v20`} stroke={A} strokeWidth={3} /></g>;
}
function Battery({ x, y }: any) { return <g><path d={`M${x} ${y-18} v36`} stroke={B} strokeWidth={3} /><path d={`M${x-12} ${y-7} h24`} stroke={R} strokeWidth={4} /><path d={`M${x-7} ${y+7} h14`} stroke={B} strokeWidth={4} /><Label x={x + 18} y={y - 8} t="+" c={R} s={16} a="start" /><Label x={x + 18} y={y + 14} t="−" s={16} a="start" /></g>; }
function AmpMeter({ x, y, t }: any) { return <g><circle cx={x} cy={y} r={17} fill="#fff" stroke={E} strokeWidth={2.5} /><Label x={x} y={y + 5} t={t} c={E} s={15} /></g>; }
function VoltMeter({ x, y }: any) { return <g><circle cx={x} cy={y} r={17} fill="#fff" stroke={R} strokeWidth={2.5} /><Label x={x} y={y + 5} t="V" c={R} s={15} /></g>; }

function Scene({ children, caption }: any) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-amber-200 bg-[#FFFBEB]">
      <svg viewBox="0 0 640 300" className="h-auto w-full" role="img">{children}</svg>
      <figcaption className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-medium text-amber-900">✏️ Schéma recréé proprement pour GEI Expliqué — pas une photo du polycopié</figcaption>
    </figure>
  );
}

export default function Diagram({ kind, title }: { kind: string; title: string }) {
  const t = title;
  if (kind === "water") return <Scene><g>
    <rect x={30} y={40} width={220} height={180} rx={16} fill="#ECFDF5" stroke={E} strokeWidth={2} />
    <path d="M50 200 C90 120 140 240 180 150 S230 90 240 120" fill="none" stroke={E} strokeWidth={3} />
    <Label x={140} y={70} t="PRESSION = TENSION U" c={E} s={15} /><Label x={140} y={92} t="en volts (V)" c={S} s={12} />
    <rect x={390} y={40} width={220} height={180} rx={16} fill="#EFF6FF" stroke={B} strokeWidth={2} />
    {[70, 105, 140, 175].map(y => <path key={y} d={`M410 ${y} h180`} stroke={A} strokeWidth={4} markerEnd="url(#arr)" />)}
    <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill={A} /></marker></defs>
    <Label x={500} y={70} t="DÉBIT = COURANT I" s={15} /><Label x={500} y={92} t="en ampères (A)" c={S} s={12} />
    <Label x={320} y={155} t="×" s={34} c={A} /><Label x={320} y={190} t={t} s={0} />
    <Label x={320} y={245} t="P = U × I  →  PUISSANCE (W)" s={16} c={R} />
  </g></Scene>;

  if (kind === "ohm") return <Scene><g>
    <Wire d="M120 60 H520 V240 H120 Z" /><Battery x={120} y={150} /><Label x={70} y={150} t="E" s={16} />
    <Resistor x={280} y={60} /><Label x={312} y={42} t="R = 47 Ω" s={15} c={R} />
    <AmpMeter x={460} y={60} t="A" /><Label x={460} y={95} t="I = 0,2 A" c={E} s={13} />
    <Wire d="M280 60 V150 M344 60 V150" /><VoltMeter x={312} y={185} /><Label x={312} y={222} t="U = 9,4 V" c={R} s={13} />
    <Label x={320} y={275} t="U = R × I   —   la loi d'Ohm" s={17} c={B} />
  </g></Scene>;

  if (kind === "color") return <Scene><g>
    <rect x={90} y={120} width={460} height={56} rx={28} fill="#D6C7A8" stroke={B} strokeWidth={2} />
    <rect x={170} y={120} width={34} height={56} fill="#DC2626" /><rect x={220} y={120} width={34} height={56} fill="#7C3AED" /><rect x={270} y={120} width={34} height={56} fill="#92400E" /><rect x={460} y={120} width={34} height={56} fill="#F59E0B" />
    <path d="M60 148 H90 M550 148 H590" stroke={B} strokeWidth={3} />
    <Label x={187} y={100} t="2" s={16} c={R} /><Label x={237} y={100} t="7" s={16} /><Label x={287} y={100} t="×10" s={15} /><Label x={477} y={100} t="±5%" s={15} c="#B45309" />
    <Label x={320} y={215} t="Rouge – Violet – Marron – Or" s={15} />
    <rect x={190} y={235} width={260} height={40} rx={10} fill={B} /><Label x={320} y={261} t="= 270 Ω  ±5%" c="#FDE68A" s={19} />
  </g></Scene>;

  if (kind === "kirchhoff") return <Scene><g>
    <circle cx={320} cy={150} r={14} fill={A} stroke={B} strokeWidth={2} /><Label x={320} y={186} t="NŒUD" s={13} c="#B45309" />
    <Wire d="M60 150 H306 M334 150 H580 M320 60 V136 M320 164 V240" />
    <path d="M90 150 l14-8 v16 z" fill={E} /><Label x={130} y={135} t="I1 = 2 A  →" c={E} s={14} a="start" />
    <path d="M470 150 l14-8 v16 z" fill={R} /><Label x={450} y={135} t="I2 = 0,5 A →" c={R} s={14} />
    <path d="M320 205 l-8 14 h16 z" fill={B} /><Label x={345} y={215} t="I3 = 1,5 A" s={14} a="start" />
    <Label x={320} y={45} t="I1 = I2 + I3   (loi des nœuds)" s={16} />
    <rect x={60} y={230} width={180} height={44} rx={10} fill="#ECFDF5" stroke={E} /><Label x={150} y={257} t="ΣI entrants = ΣI sortants" c={E} s={13} />
    <rect x={400} y={230} width={180} height={44} rx={10} fill="#FEF2F2" stroke={R} /><Label x={490} y={257} t="Maille : ΣU = 0" c={R} s={13} />
  </g></Scene>;

  if (kind === "series") return <Scene><g>
    <Label x={160} y={35} t="SÉRIE : même courant" s={15} c={E} /><Label x={480} y={35} t="PARALLÈLE : même tension" s={15} c={R} />
    <Wire d="M40 90 H280 V170 H40 Z" /><Resistor x={90} y={90} /><Resistor x={185} y={90} /><Label x={160} y={200} t="Req = R1 + R2" s={15} c={E} />
    <Wire d="M360 90 H600 M360 170 H600 M360 90 V170 M600 90 V170" />
    <Resistor x={445} y={120} /><Resistor x={445} y={150} vertical /><Resistor x={530} y={150} vertical />
    <Label x={480} y={200} t="1/Req = 1/R1 + 1/R2" s={15} c={R} />
    <Label x={320} y={255} t="10 Ω + 20 Ω = 30 Ω   •   10 Ω // 20 Ω ≈ 6,7 Ω" s={15} />
  </g></Scene>;

  if (kind === "divider") return <Scene><g>
    <Wire d="M100 50 H540 V250 H100 Z" /><Battery x={100} y={150} /><Label x={55} y={150} t="E=12V" s={14} />
    <Resistor x={220} y={50} /><Label x={252} y={35} t="R1 = 1kΩ" s={14} /><Resistor x={380} y={50} /><Label x={412} y={35} t="R2 = 3kΩ" s={14} />
    <Wire d="M252 50 V120 M444 50 V120" /><VoltMeter x={252} y={150} /><VoltMeter x={444} y={150} />
    <Label x={252} y={190} t="U1 = 3 V" c={R} s={14} /><Label x={444} y={190} t="U2 = 9 V" c={E} s={14} />
    <Label x={320} y={275} t="U2 = E × R2/(R1+R2)  =  12 × 3/4  =  9 V" s={16} />
  </g></Scene>;

  if (kind === "capacitor") return <Scene><g>
    <Wire d="M80 150 H250 M390 150 H560" /><path d="M250 90 V210 M390 90 V210" stroke={B} strokeWidth={6} />
    <Label x={320} y={80} t="Condensateur  C" s={16} /><Label x={320} y={245} t="+  +  +  +  +" c={R} s={16} /><Label x={320} y={268} t="−  −  −  −  −" c={B} s={16} />
    <Label x={165} y={135} t="U" s={16} c={R} /><Label x={475} y={135} t="Q = C × U" s={15} c={E} />
    <path d="M80 240 C180 240 220 120 300 90" fill="none" stroke={A} strokeWidth={3} /><Label x={130} y={265} t="Charge →" s={13} c="#B45309" />
  </g></Scene>;

  if (kind === "inductor") return <Scene><g>
    <Wire d="M70 150 H180" />{[0,1,2,3,4,5].map(i => <path key={i} d={`M${180+i*38} 150 a19 19 0 0 1 38 0`} fill="none" stroke={B} strokeWidth={3} />)}<Wire d="M408 150 H570" />
    <Label x={320} y={80} t="Bobine / Inductance  L" s={16} /><Label x={320} y={215} t="U = L × dI/dt" s={16} c={R} />
    <path d="M80 255 C180 255 220 170 320 170 S480 255 570 255" fill="none" stroke={E} strokeWidth={3} strokeDasharray="7 6" /><Label x={320} y={285} t="Le courant monte doucement, sans saut" s={13} c={E} />
  </g></Scene>;

  if (kind === "energy") return <Scene><g>
    <rect x={50} y={60} width={250} height={170} rx={16} fill="#FFFBEB" stroke={A} strokeWidth={2} /><Label x={175} y={95} t="CONDENSATEUR" s={15} c="#B45309" /><Label x={175} y={145} t="Ec = ½·C·U²" s={22} /><Label x={175} y={185} t="champ électrique" s={13} c={S} />
    <rect x={340} y={60} width={250} height={170} rx={16} fill="#ECFDF5" stroke={E} strokeWidth={2} /><Label x={465} y={95} t="BOBINE" s={15} c={E} /><Label x={465} y={145} t="El = ½·L·I²" s={22} /><Label x={465} y={185} t="champ magnétique" s={13} c={S} />
    <Label x={320} y={265} t="Stocker = tendre un élastique, puis le relâcher" s={14} />
  </g></Scene>;

  if (kind === "transient-rc" || kind === "curve-read") return <Scene><g>
    <path d="M90 250 H570 M90 250 V40" stroke={B} strokeWidth={2} /><Label x={575} y={255} t="t" s={15} a="start" /><Label x={70} y={45} t="Uc" s={15} />
    <path d="M90 250 L170 250" stroke={S} strokeDasharray="5 5" /><path d="M90 250 C200 248 300 150 420 105 S540 80 570 78" fill="none" stroke={A} strokeWidth={4} />
    <path d="M90 78 H570" stroke={R} strokeDasharray="6 5" /><Label x={480} y={68} t="E (final)" c={R} s={14} />
    <path d="M230 250 V140" stroke={E} strokeWidth={2} /><Label x={230} y={270} t="τ → 63%" c={E} s={14} />
    <path d="M470 250 V95" stroke={E} strokeWidth={2} /><Label x={470} y={270} t="5τ ≈ 100%" c={E} s={14} />
    <Label x={320} y={22} t="Charge RC : Uc = E(1 − e^(−t/τ))" s={15} />
  </g></Scene>;

  if (kind === "transient-rl") return <Scene><g>
    <path d="M90 250 H570 M90 250 V40" stroke={B} strokeWidth={2} /><Label x={575} y={255} t="t" s={15} a="start" /><Label x={65} y={45} t="i" s={15} />
    <path d="M90 250 C200 248 300 150 420 105 S540 80 570 78" fill="none" stroke={E} strokeWidth={4} />
    <path d="M90 78 H570" stroke={R} strokeDasharray="6 5" /><Label x={460} y={68} t="E/R (final)" c={R} s={14} />
    <path d="M230 250 V140" stroke={A} strokeWidth={2} /><Label x={230} y={270} t="τ = L/R" c="#B45309" s={14} />
    <Label x={320} y={22} t="RL : le courant monte sans jamais sauter" s={15} />
  </g></Scene>;

  if (kind === "sine") return <Scene><g>
    <path d="M40 150 H600 M40 150 V30 M40 150 V270" stroke={B} strokeWidth={2} /><Label x={605} y={155} t="t" s={14} a="start" />
    <path d="M40 150 C120 150 140 45 220 45 S320 150 400 150 S520 255 600 150" fill="none" stroke={A} strokeWidth={4} />
    <path d="M220 45 V150" stroke={R} strokeDasharray="5 4" /><Label x={220} y={35} t="Umax = 325 V" c={R} s={14} />
    <path d="M40 195 H600" stroke={E} strokeDasharray="6 5" /><Label x={480} y={188} t="Ueff = 230 V" c={E} s={14} />
    <path d="M40 230 H240" stroke={B} strokeWidth={3} /><path d="M40 225 V235 M240 225 V235" stroke={B} strokeWidth={2} /><Label x={140} y={255} t="T = 20 ms (50 Hz)" s={13} />
  </g></Scene>;

  if (kind === "impedance") return <Scene><g>
    <circle cx={200} cy={150} r={78} fill="#FEF3C7" stroke={B} strokeWidth={2} /><Label x={200} y={135} t="R" s={22} /><Label x={200} y={165} t="résistance" s={13} c={S} />
    <circle cx={440} cy={150} r={78} fill="#ECFDF5" stroke={E} strokeWidth={2} /><Label x={440} y={135} t="jLω / 1/(jCω)" s={17} c={E} /><Label x={440} y={165} t="bobine / condo" s={13} c={S} />
    <path d="M278 150 H362" stroke={B} strokeWidth={3} markerEnd="url(#a2)" /><defs><marker id="a2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill={B} /></marker></defs>
    <Label x={320} y={265} t="Z totale = on calcule comme des résistances, en complexes" s={15} />
  </g></Scene>;

  if (kind === "resonance") return <Scene><g>
    <path d="M90 250 H570 M90 250 V50" stroke={B} strokeWidth={2} /><Label x={500} y={275} t="fréquence →" s={14} /><Label x={60} y={55} t="I" s={15} />
    <path d="M90 230 C200 225 260 215 310 90 C330 40 350 40 370 90 C410 200 500 225 570 230" fill="none" stroke={R} strokeWidth={4} />
    <path d="M340 250 V70" stroke={A} strokeWidth={2} strokeDasharray="5 4" /><Label x={340} y={270} t="f0 : courant MAX" c="#B45309" s={14} />
    <Label x={320} y={28} t="Résonance RLC série : XL = XC" s={15} />
  </g></Scene>;

  if (kind === "power-triangle") return <Scene><g>
    <path d="M140 230 L500 230 L500 80 Z" fill="#FEF3C7" stroke={B} strokeWidth={2.5} />
    <path d="M500 230 h-28 v-28 h28" fill="none" stroke={B} strokeWidth={2} />
    <Label x={320} y={218} t="P active (W)" s={15} c={E} /><Label x={515} y={160} t="Q réactive (var)" s={14} c={R} a="start" />
    <Label x={300} y={140} t="S apparente (VA)" s={15} transform="rotate(-24 300 140)" />
    <Label x={320} y={35} t="S² = P² + Q²" s={18} /><Label x={320} y={270} t="φ : angle entre U et I" s={13} c={S} />
  </g></Scene>;

  if (kind === "pf") return <Scene><g>
    <circle cx={180} cy={150} r={75} fill="#FEF2F2" stroke={R} strokeWidth={2} /><Label x={180} y={140} t="cosφ = 0,75" s={16} c={R} /><Label x={180} y={168} t="moteur seul" s={13} c={S} /><Label x={180} y={190} t="I = 8,7 A" s={14} />
    <path d="M255 150 H385" stroke={B} strokeWidth={3} />
    <circle cx={465} cy={150} r={75} fill="#ECFDF5" stroke={E} strokeWidth={2} /><Label x={465} y={140} t="cosφ = 0,95" s={16} c={E} /><Label x={465} y={168} t="+ condensateur" s={13} c={S} /><Label x={465} y={190} t="I = 6,9 A ↓" s={14} />
    <Label x={320} y={262} t="Même puissance utile, moins de courant gaspillé" s={15} />
  </g></Scene>;

  if (kind === "power-compare") return <Scene><g>
    <rect x={50} y={60} width={260} height={170} rx={16} fill="#FFFBEB" stroke={A} strokeWidth={2} /><Label x={180} y={100} t="CONTINU" s={16} c="#B45309" /><Label x={180} y={150} t="P = U × I" s={21} /><Label x={180} y={185} t="U et I toujours dans le même sens" s={12} c={S} />
    <rect x={330} y={60} width={260} height={170} rx={16} fill="#ECFDF5" stroke={E} strokeWidth={2} /><Label x={460} y={100} t="ALTERNATIF" s={16} c={E} /><Label x={460} y={150} t="P = U·I·cosφ" s={21} /><Label x={460} y={185} t="U et I peuvent être décalés (φ)" s={12} c={S} />
  </g></Scene>;

  if (kind === "transformer" || kind === "transformer-loss" || kind === "transformer-grid") return <Scene><g>
    <rect x={250} y={45} width={140} height={210} rx={10} fill="#E7E5E4" stroke={B} strokeWidth={2} />
    {[70, 95, 120, 145, 170, 195].map(y => <path key={y} d={`M205 ${y} a22 14 0 0 1 45 0`} fill="none" stroke={R} strokeWidth={3} />)}
    {[70, 95, 120, 145, 170, 195].map(y => <path key={y} d={`M390 ${y} a22 14 0 0 0 45 0`} fill="none" stroke={E} strokeWidth={3} />)}
    <Wire d="M60 150 H205 M435 150 H580" />
    <Label x={130} y={130} t="Primaire" s={14} c={R} /><Label x={130} y={175} t="U1 = 230 V" s={13} />
    <Label x={510} y={130} t="Secondaire" s={14} c={E} /><Label x={510} y={175} t="U2 = m·U1" s={13} />
    <Label x={320} y={285} t="m = N2/N1 = U2/U1 = I1/I2   •   Aucun contact électrique !" s={15} />
  </g></Scene>;

  if (kind === "three-phase") return <Scene><g>
    <circle cx={320} cy={150} r={16} fill={A} stroke={B} strokeWidth={2} /><Label x={320} y={190} t="NEUTRE" s={12} c="#B45309" />
    {[[-140, -95, "Phase 1"], [140, -95, "Phase 2"], [0, 130, "Phase 3"]].map(([dx, dy, lb]: any, i) => (
      <g key={i}><path d={`M320 150 L${320+dx} ${150+dy}`} stroke={[R, E, "#2563EB"][i]} strokeWidth={3} /><circle cx={320+dx} cy={150+dy} r={24} fill="#fff" stroke={[R, E, "#2563EB"][i]} strokeWidth={2} /><Label x={320+dx} y={155+dy} t="~" s={20} /></g>
    ))}
    <Label x={320} y={40} t="ÉTOILE (Y) : 230 V phase-neutre • 400 V entre phases" s={15} />
  </g></Scene>;

  if (kind === "three-power" || kind === "three-neutral") return <Scene><g>
    <rect x={60} y={70} width={520} height={80} rx={14} fill={B} /><Label x={320} y={118} t="P = √3 · U · I · cosφ" c="#FDE68A" s={24} />
    <Label x={320} y={195} t="400 V  •  I de ligne  •  cosφ du moteur" s={15} />
    <Label x={320} y={240} t="Le √3 = le travail d'équipe des 3 phases" s={14} c={E} />
  </g></Scene>;

  if (kind === "vector-cross") return <Scene><g>
    <Wire d="M80 220 V60 M80 220 H560" /><path d="M80 220 L290 90" stroke={A} strokeWidth={4} markerEnd="url(#vc)" /><path d="M80 220 L410 150" stroke={E} strokeWidth={4} markerEnd="url(#vc2)" />
    <defs><marker id="vc" markerWidth="10" markerHeight="10" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={A} /></marker><marker id="vc2" markerWidth="10" markerHeight="10" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={E} /></marker></defs>
    <Label x={300} y={72} t="A⃗ (2,1,2)" s={15} c={A} a="start" /><Label x={420} y={150} t="B⃗ (1,−1,2)" s={15} c={E} a="start" />
    <Label x={80} y={245} t="O" s={14} /><Label x={130} y={205} t="θ" s={16} />
    <path d="M80 200 a20 20 0 0 1 8-8" fill="none" stroke={B} />
    <rect x={30} y={262} width={580} height={34} rx={10} fill={B} /><Label x={320} y={284} t="A⃗·B⃗ = AxBx+AyBy+AzBz = ‖A‖‖B‖cosθ" c="#FDE68A" s={15} />
  </g></Scene>;

  if (kind === "coords") return <Scene><g>
    <circle cx={110} cy={110} r={70} fill="#FEF3C7" stroke={A} strokeWidth={2} /><path d="M110 40 V180 M40 110 H180" stroke="#F0E6C8" /><path d="M110 110 L160 60" stroke={A} strokeWidth={4} /><circle cx={160} cy={60} r={6} fill={A} />
    <Label x={110} y={200} t="POLAIRES (ρ, θ)" s={13} c="#B45309" />
    <rect x={235} y={40} width={170} height={140} rx={12} fill="#ECFDF5" stroke={E} strokeWidth={2} /><Wire d="M250 165 H390 M250 165 V55" /><path d="M260 165 L350 90" stroke={E} strokeWidth={4} /><circle cx={350} cy={90} r={5} fill={E} />
    <Label x={320} y={200} t="CYLINDRIQUES (ρ, θ, z)" s={13} c={E} />
    <circle cx={495} cy={110} r={70} fill="#FEF2F2" stroke={R} strokeWidth={2} /><path d="M495 40 V180 M425 110 H565" stroke="#FECACA" /><path d="M495 110 L520 55" stroke={R} strokeWidth={4} /><circle cx={520} cy={55} r={5} fill={R} />
    <Label x={495} y={200} t="SPHÉRIQUES (r, θ, φ)" s={13} c={R} />
    <Label x={320} y={255} t="OM⃗ = x·ex⃗+y·ey⃗+z·ez⃗  =  ρ·e⃗ρ+z·ez⃗  =  r·e⃗r" s={15} />
  </g></Scene>;

  if (kind === "field-types") return <Scene><g>
    <rect x={30} y={50} width={270} height={180} rx={16} fill="#FFFBEB" stroke={A} strokeWidth={2} />
    <Label x={165} y={80} t="CHAMP SCALAIRE U(M)" s={14} c="#B45309" />
    {[[70, 120, "21°"], [140, 100, "27°"], [220, 115, "19°"], [100, 175, "15°"], [200, 170, "24°"]].map(([x, y, tt]: any, i) => <g key={i}><circle cx={x} cy={y} r={16} fill="#FDE68A" stroke={B} /><Label x={x} y={y + 4} t={tt} s={11} /></g>)}
    <Label x={165} y={215} t="un nombre par point (ex : température)" s={11} c={S} />
    <rect x={340} y={50} width={270} height={180} rx={16} fill="#ECFDF5" stroke={E} strokeWidth={2} />
    <Label x={475} y={80} t="CHAMP VECTORIEL V⃗(M)" s={14} c={E} />
    {[[380, 120, 420, 100], [450, 150, 500, 140], [380, 185, 420, 195], [500, 115, 545, 95]].map(([x1, y1, x2, y2]: any, i) => <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={E} strokeWidth={3} markerEnd="url(#ft)" />)}
    <defs><marker id="ft" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill={E} /></marker></defs>
    <Label x={475} y={215} t="une flèche par point (ex : courant de l'eau)" s={11} c={S} />
  </g></Scene>;

  if (kind === "nabla") return <Scene><g>
    <path d="M40 250 C160 250 220 60 330 60 S520 250 600 250" fill="none" stroke={A} strokeWidth={4} />
    <Label x={120} y={238} t="SURFACE DE NIVEAU" s={12} c="#B45309" /><path d="M330 60 V250" stroke={R} strokeWidth={2} strokeDasharray="6 5" /><path d="M330 170 L400 130" stroke={R} strokeWidth={3} markerEnd="url(#nb)" />
    <defs><marker id="nb" markerWidth="9" markerHeight="9" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={R} /></marker></defs>
    <Label x={420} y={115} t="grad f = ∇⃗f" c={R} s={16} a="start" /><Label x={420} y={133} t="⊥ et vers le croissant" s={11} c={S} a="start" />
    <circle cx={135} cy={155} r={14} fill="#ECFDF5" stroke={E} strokeWidth={2} /><circle cx={135} cy={155} r={6} fill={E} /><path d="M135 200 v-8 M100 178 l6-6 M170 178 l-6-6" stroke={E} strokeWidth={2} /><Label x={135} y={222} t="div : source +" c={E} s={12} />
    <circle cx={525} cy={155} r={14} fill="#FEF2F2" stroke={R} strokeWidth={2} /><path d="M525 145 a20 20 0 1 1 -20 18" fill="none" stroke={R} strokeWidth={2} markerEnd="url(#nb2)" /><defs><marker id="nb2" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L7 4 L0 8 Z" fill={R} /></marker></defs><Label x={525} y={222} t="rot : tourbillon" c={R} s={12} />
    <Label x={320} y={285} t="∇⃗ = (∂/∂x)ex⃗ + (∂/∂y)ey⃗ + (∂/∂z)ez⃗" s={16} />
  </g></Scene>;

  if (kind === "coulomb") return <Scene><g>
    <circle cx={170} cy={150} r={30} fill={R} opacity={0.9} /><Label x={170} y={156} t="+" c="#fff" s={26} />
    <circle cx={470} cy={150} r={30} fill="#2563EB" /><Label x={470} y={156} t="−" c="#fff" s={26} />
    <path d="M205 150 H435" stroke={B} strokeWidth={2} strokeDasharray="7 5" />
    <path d="M240 138 v24" stroke={B} strokeWidth={2} /><path d="M430 138 v24" stroke={B} strokeWidth={2} /><Label x={335} y={128} t="r" s={16} />
    <path d="M215 150 L260 150" stroke={R} strokeWidth={3} markerEnd="url(#c1)" /><path d="M425 150 L380 150" stroke="#2563EB" strokeWidth={3} markerEnd="url(#c2)" />
    <defs><marker id="c1" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill={R} /></marker><marker id="c2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L7 3 L0 6 Z" fill="#2563EB" /></marker></defs>
    <Label x={335} y={185} t="ATTRACTION (signes opposés)" c={S} s={12} />
    <rect x={120} y={235} width={400} height={40} rx={12} fill={B} /><Label x={320} y={260} t="F = (1/4πε₀)·qQ/r²  ≈ 9×10⁹ qQ/r²" c="#FDE68A" s={15} />
  </g></Scene>;

  if (kind === "fieldlines") return <Scene><g>
    <circle cx={110} cy={150} r={22} fill={R} /><Label x={110} y={156} t="+" c="#fff" s={22} />
    <circle cx={530} cy={150} r={22} fill="#2563EB" /><Label x={530} y={156} t="−" c="#fff" s={22} />
    {[[-55, "M135 150 C250 60 390 60 505 150"], [0, "M135 150 H505"], [55, "M135 150 C250 240 390 240 505 150"], [-25, "M135 150 C250 105 390 105 505 150"], [25, "M135 150 C250 195 390 195 505 150"]].map(([_, d]: any, i) => <path key={i} d={d as string} fill="none" stroke={E} strokeWidth={2.5} markerEnd="url(#fl)" />)}
    <defs><marker id="fl" markerWidth="9" markerHeight="9" refX="6" refY="3.5" orient="auto"><path d="M0 0 L8 3.5 L0 7 Z" fill={E} /></marker></defs>
    <Label x={320} y={30} t="Lignes de champ : + → −, ne se croisent jamais" s={15} c={E} />
    <Label x={320} y={278} t="dq = λ·dl = σ·dS = ρ·dV  (distributions continues)" s={14} />
  </g></Scene>;

  if (kind === "equipotential") return <Scene><g>
    <circle cx={320} cy={150} r={26} fill={R} /><Label x={320} y={157} t="+" c="#fff" s={22} />
    {[44, 78, 116].map(r => <circle key={r} cx={320} cy={150} r={r} fill="none" stroke={E} strokeWidth={2} strokeDasharray={r === 78 ? "0" : "5 5"} opacity={0.9 - r / 200} />)}
    <path d="M320 18 V124" stroke={R} strokeWidth={3} markerEnd="url(#ep)" />
    <defs><marker id="ep" markerWidth="9" markerHeight="9" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={R} /></marker></defs>
    <Label x={335} y={45} t="E⃗ = −grad V" c={R} s={15} a="start" /><Label x={470} y={155} t="V = cste" c={E} s={13} />
    <Label x={320} y={285} t="Surfaces équipotentielles ⊥ aux lignes de champ" s={15} />
  </g></Scene>;

  if (kind === "dipole") return <Scene><g>
    <circle cx={230} cy={150} r={26} fill={R} /><Label x={230} y={157} t="+" c="#fff" /><circle cx={390} cy={150} r={26} fill="#2563EB" /><Label x={390} y={157} t="−" c="#fff" />
    <path d="M262 150 H358" stroke={A} strokeWidth={5} markerEnd="url(#dp)" />
    <defs><marker id="dp" markerWidth="9" markerHeight="9" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={A} /></marker></defs>
    <Label x={310} y={128} t="p⃗ = q·d⃗" c={A} s={16} /><Label x={310} y={178} t="du − vers le +" s={11} c={S} />
    <Label x={320} y={60} t="V = (1/4πε₀)·p·cosθ / r²   (r >> d)" s={15} />
    <path d="M320 245 v-45" stroke={B} strokeWidth={2} strokeDasharray="5 4" /><Label x={330} y={225} t="q et −q séparées de d" s={12} a="start" />
  </g></Scene>;

  if (kind === "flux") return <Scene><g>
    <ellipse cx={320} cy={150} rx={150} ry={95} fill="#ECFDF5" stroke={E} strokeWidth={2} strokeDasharray="8 6" />
    <ellipse cx={320} cy={150} rx={150} ry={95} fill="none" stroke={E} strokeWidth={6} opacity={0.12} />
    {[300, 322, 344, 280].map((x, i) => <path key={i} d={`M${x} -10 V260`} stroke={A} strokeWidth={3} opacity={0.75} markerEnd="url(#fx)" />)}
    <defs><marker id="fx" markerWidth="9" markerHeight="9" refX="4" refY="5" orient="auto"><path d="M0 0 L5 9 L10 0 Z" fill={A} /></marker></defs>
    <Label x={320} y={155} t="φ = ∬E⃗·dS⃗" s={20} c={B} /><Label x={320} y={278} t="Le cosα compte : φ = E·S·cosα" s={15} />
  </g></Scene>;

  if (kind === "gauss") return <Scene><g>
    <circle cx={320} cy={150} r={85} fill="#FEF3C7" stroke={A} strokeWidth={3} />
    <circle cx={320} cy={150} r={14} fill={R} /><Label x={320} y={156} t="+" c="#fff" s={18} />
    {[[320, 30, 320, 66], [320, 272, 320, 232], [88, 150, 236, 150], [552, 150, 404, 150], [168, 45, 258, 88], [470, 45, 380, 88], [168, 255, 258, 210], [470, 255, 380, 210]].map((p, i) => <path key={i} d={`M${p[0]} ${p[1]} L${p[2]} ${p[3]}`} stroke={E} strokeWidth={2} />)}
    <Label x={320} y={28} t="SURFACE DE GAUSS (fictive, fermée)" s={13} c="#B45309" />
    <rect x={190} y={248} width={260} height={42} rx={12} fill={B} /><Label x={320} y={274} t="∯E⃗·dS⃗ = Q_int / ε₀" c="#FDE68A" s={17} />
  </g></Scene>;

  if (kind === "gauss-apps") return <Scene><g>
    <Label x={105} y={42} t="SPHÈRE" s={13} c="#B45309" /><circle cx={105} cy={115} r={42} fill="#FEF3C7" stroke={B} strokeWidth={2} /><circle cx={105} cy={115} r={7} fill={R} /><path d="M105 30 v-15 M105 200 v15 M15 115 H0 M195 115 h15" stroke={E} strokeWidth={2} /><Label x={105} y={182} t="E ∝ 1/r² (ext.)" s={11} c={E} />
    <Label x={320} y={42} t="CYLINDRE / FIL" s={13} c={E} /><rect x={288} y={30} width={64} height={170} fill="#ECFDF5" stroke={E} strokeWidth={2} /><path d="M288 115 H270 M352 115 H370" stroke={E} strokeWidth={2} /><circle cx={255} cy={115} r={30} fill="none" stroke={E} strokeDasharray="5 4" /><circle cx={385} cy={115} r={30} fill="none" stroke={E} strokeDasharray="5 4" /><Label x={320} y={182} t="E ∝ 1/ρ" s={12} c={E} />
    <Label x={535} y={42} t="PLAN" s={13} c="#2563EB" /><path d="M480 60 H590 M480 170 H590" stroke="#2563EB" strokeWidth={5} />{[505, 535, 565].map(x => <g key={x}><path d={`M${x} 70 V115`} stroke={A} strokeWidth={2.5} markerEnd="url(#ga)" /><path d={`M${x} 160 V120`} stroke={A} strokeWidth={2.5} markerEnd="url(#ga2)" /></g>)}
    <defs><marker id="ga" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L4 8 L8 0 Z" fill={A} /></marker><marker id="ga2" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 8 L4 0 L8 8 Z" fill={A} /></marker></defs>
    <Label x={535} y={182} t="E = σ/2ε₀ (partout)" s={11} c="#2563EB" />
    <Label x={320} y={240} t="La symétrie dicte la surface de Gauss : sphère / cylindre / plan" s={14} />
  </g></Scene>;

  if (kind === "conductor") return <Scene><g>
    <circle cx={320} cy={150} r={82} fill="#E7E5E4" stroke={B} strokeWidth={2.5} />
    {Array.from({ length: 14 }).map((_, i) => { const a = (i / 14) * 2 * Math.PI; return <circle key={i} cx={320 + 82 * Math.cos(a)} cy={150 + 82 * Math.sin(a)} r={6.5} fill={R} stroke="#fff" strokeWidth={1.5} />; })}
    <Label x={320} y={146} t="E⃗ int = 0" s={20} /><Label x={320} y={170} t="+ Q en surface" s={13} c={R} />
    <path d="M320 52 v-30 M320 248 v30 M108 150 H70 M532 150 h-38" stroke={E} strokeWidth={2.5} /><Label x={320} y={16} t="E⃗ = (σ/ε₀)·n⃗  ⊥ surface" s={13} c={E} />
  </g></Scene>;

  if (kind === "influence") return <Scene><g>
    <circle cx={105} cy={150} r={24} fill={R} /><Label x={105} y={157} t="+" c="#fff" s={20} /><Label x={105} y={192} t="charge voisine" s={11} c={S} />
    <rect x={235} y={80} width={200} height={140} rx={18} fill="#E7E5E4" stroke={B} strokeWidth={2} />
    <circle cx={262} cy={150} r={17} fill="#2563EB" /><Label x={262} y={156} t="−" c="#fff" />
    <circle cx={408} cy={150} r={17} fill={R} /><Label x={408} y={156} t="+" c="#fff" />
    <Label x={335} y={105} t="conducteur neutre" s={12} /><Label x={335} y={206} t="INFLUENCE : charges se séparent" s={12} c={B} />
    <Label x={320} y={265} t="Cage de Faraday → E⃗ = 0 à l'intérieur du blindage" s={14} c={E} />
  </g></Scene>;

  if (kind === "current") return <Scene><g>
    <path d="M70 150 H550" stroke={B} strokeWidth={4} />
    {[[150, "→"], [250, "→"], [350, "→"], [450, "→"]].map(([x, _]: any, i) => <path key={i} d={`M${x - 18} 150 h36`} stroke={A} strokeWidth={6} markerEnd="url(#cur)" />)}
    <defs><marker id="cur" markerWidth="11" markerHeight="11" refX="7" refY="4" orient="auto"><path d="M0 0 L9 4 L0 8 Z" fill={A} /></marker></defs>
    <circle cx={105} cy={150} r={16} fill={R} /><circle cx={200} cy={158} r={9} fill="#2563EB" /><circle cx={330} cy={142} r={9} fill="#2563EB" /><circle cx={430} cy={158} r={9} fill="#2563EB" />
    <Label x={320} y={85} t="I = dq/dt  (1 A = 1 C/s)" s={18} /><Label x={320} y={235} t="Sens conventionnel du courant : + → −  (les e⁻ vont à l'envers)" s={13} c={S} />
  </g></Scene>;

  if (kind === "joule") return <Scene><g>
    <path d="M70 180 H250 L280 150 H430 L460 180 H590" fill="none" stroke={B} strokeWidth={3} />
    <path d="M250 165 L268 180 L268 132 L250 147 Z M460 165 L442 180 L442 132 L460 147 Z" fill={A} stroke={B} />
    <path d="M305 145 L320 120 M335 145 L345 118 M365 145 L375 120" stroke={R} strokeWidth={4} />
    <Label x={345} y={103} t="♨️ CHALEUR" c={R} s={14} />
    <Label x={320} y={235} t="P = U·I = R·I² = U²/R   •   W = P·t   •   1 kWh = 3,6×10⁶ J" s={15} />
  </g></Scene>;

  if (kind === "thevenin") return <Scene><g>
    <Wire d="M60 80 H200 V160 H60 Z" /><Battery x={60} y={120} /><Resistor x={85} y={80} /><Label x={120} y={45} t="E, r (générateur réel)" s={13} c={R} />
    <Label x={320} y={130} t="≡" s={34} c={A} />
    <Wire d="M390 80 H530 V160 H390 Z" /><Battery x={390} y={120} /><Resistor x={415} y={80} /><Label x={455} y={45} t="Thévenin : E_th série R_th" s={13} c={E} />
    <Label x={320} y={245} t="U = E − r·I   •   I_N = E_th/R_th" s={16} />
  </g></Scene>;

  if (kind === "millman") return <Scene><g>
    <circle cx={320} cy={140} r={10} fill={A} stroke={B} strokeWidth={2} /><Label x={320} y={174} t="NŒUD" s={11} c="#B45309" />
    <Wire d="M110 140 H310 M330 140 H530 M320 40 V130 M320 150 V240" />
    <Battery x={110} y={140} /><Label x={72} y={144} t="E1" s={14} /><Battery x={530} y={140} /><Label x={560} y={144} t="E2" s={14} /><Wire d="M60 240 H580" />
    <Resistor x={180} y={140} /><Resistor x={400} y={140} />
    <Label x={320} y={28} t="V = (Σ Ei/Ri) / (Σ 1/Ri)" s={17} /><Label x={180} y={195} t="R1" s={12} /><Label x={440} y={195} t="R2" s={12} /><Label x={320} y={265} t="Millman : la f.é.m. du nœud en une seule ligne" s={13} c={S} />
  </g></Scene>;

  if (kind === "kennelly") return <Scene><g>
    <path d="M320 55 L195 230 L445 230 Z" fill="#FEF3C7" stroke={B} strokeWidth={2.5} />
    <circle cx={320} cy={140} r={16} fill={A} stroke={B} strokeWidth={2} /><circle cx={320} cy={55} r={8} fill={B} /><circle cx={195} cy={230} r={8} fill={B} /><circle cx={445} cy={230} r={8} fill={B} />
    <path d="M320 71 L320 124" stroke={R} strokeWidth={3} /><path d="M312 168 L215 222" stroke={R} strokeWidth={3} /><path d="M328 168 L425 222" stroke={R} strokeWidth={3} />
    <Label x={345} y={105} t="R₁ = r₂·r₃/Σr" s={12} a="start" c={R} /><Label x={175} y={195} t="R₂ = r₁·r₃/Σr" s={12} c={R} /><Label x={400} y={195} t="R₃ = r₁·r₂/Σr" s={12} c={R} />
    <Label x={320} y={140} t="" s={0} /><Label x={110} y={120} t="" s={0} />
    <Label x={320} y={272} t="Triangle → étoile : R = r₂·r₃/(r₁+r₂+r₃)  •  R triangle égales = r → R étoile = r/3" s={13} />
  </g></Scene>;

  return <Scene><g><Wire d="M100 60 H540 V240 H100 Z" /><Battery x={100} y={150} /><Resistor x={280} y={60} /><Label x={320} y={155} t={t} s={16} /></g></Scene>;
}
