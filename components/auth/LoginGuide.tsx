/**
 * Le personnage de l'accueil, accoudé au formulaire de connexion. Il suit des
 * yeux l'adresse tapée, se cache les yeux pour le mot de passe et en découvre un
 * quand on choisit de l'afficher. Décoratif : styles `.lg-*` ci-dessous.
 */
export type GuideMood = "idle" | "email" | "password" | "peek" | "error" | "success";

const SKIN = "#B97A4B";
const SHIRT = "#14532D";
const HAIR = "#15110E";

const CSS = `
.lg-hand{transform:translateY(96px);transition:transform .45s cubic-bezier(.34,1.3,.64,1)}
.lg[data-mood=password] .lg-hand,.lg[data-mood=peek] .lg-hand-l{transform:none}
.lg[data-mood=peek] .lg-hand-r{transform:translateY(24px)}
.lg-pupils{transition:transform .2s ease-out}
.lg-lids{animation:lg-blink 5s ease-in-out infinite;transform-origin:80px 63px}
.lg-head{transition:transform .5s cubic-bezier(.34,1.56,.64,1);transform-origin:80px 96px}
.lg[data-mood=email] .lg-head{transform:rotate(-3deg) translateY(2px)}
.lg[data-mood=success] .lg-head{transform:translateY(-5px)}
.lg[data-mood=error] .lg-head{animation:lg-no .5s ease-in-out 2}
@keyframes lg-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes lg-no{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@media (prefers-reduced-motion:reduce){.lg *{animation:none!important;transition:none!important}}
`;

export default function LoginGuide({ mood, look = 0, className = "" }: { mood: GuideMood; look?: number; className?: string }) {
  const sleeve = { stroke: SHIRT, strokeWidth: 21, strokeLinecap: "round" as const, fill: "none" };
  const gaze = mood === "email" ? `translate(${(-5 + Math.min(1, look) * 10).toFixed(1)}px, 4px)` : "none";
  return (
    <svg viewBox="14 4 132 108" aria-hidden data-mood={mood} className={`lg block overflow-hidden ${className}`}>
      <style>{CSS}</style>
      <path d="M36 130 Q36 102 62 100 H98 Q124 102 124 130 Z" fill={SHIRT} />
      <path d="M68 100 L80 120 L92 100 Z" fill="#fff" />
      <rect x="72" y="82" width="16" height="22" rx="6" fill={SKIN} />

      <g className="lg-head">
        <circle cx="46" cy="62" r="6" fill={SKIN} />
        <circle cx="114" cy="62" r="6" fill={SKIN} />
        <circle cx="80" cy="58" r="34" fill={SKIN} />
        <path d="M44 54 Q42 18 80 16 Q118 18 116 54 Q104 34 80 34 Q56 34 44 54 Z" fill={HAIR} />
        <g stroke={HAIR} strokeWidth="4" strokeLinecap="round" fill="none">
          {mood === "error" ? <path d="M58 47 L73 51 M102 47 L87 51" /> : <path d="M58 49 Q66 43 74 47 M86 47 Q94 43 102 49" />}
        </g>
        <g className="lg-lids">
          <g fill="#fff">
            <circle cx="67" cy="62" r="7.5" />
            <circle cx="93" cy="62" r="7.5" />
          </g>
          <g className="lg-pupils" fill="#16110d" style={{ transform: gaze }}>
            <circle cx="67" cy="62" r="3.8" />
            <circle cx="93" cy="62" r="3.8" />
          </g>
        </g>
        <path d="M80 66 q-4 7 1 9" stroke="#9C6238" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path
          d={mood === "error" ? "M71 85 Q80 78 89 85" : mood === "success" ? "M67 79 Q80 95 93 79 Z" : "M70 81 Q80 88 90 81"}
          stroke="#4a1717"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={mood === "success" ? "#fff" : "none"}
        />
      </g>

      <g className="lg-hand lg-hand-l">
        <path d="M30 128 L56 76" {...sleeve} />
        <circle cx="65" cy="62" r="14" fill={SKIN} />
        <path d="M62 50 V60 M69 50 V60" stroke="#9C6238" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g className="lg-hand lg-hand-r">
        <path d="M130 128 L104 76" {...sleeve} />
        <circle cx="95" cy="62" r="14" fill={SKIN} />
        <path d="M91 50 V60 M98 50 V60" stroke="#9C6238" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    </svg>
  );
}
