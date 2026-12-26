"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { Link } from "@/navigation";
import IdentityCard from "@/components/home/IdentityCard";

/* ------------------------------------------------------------------ */
/* Utilitaires de mouvement                                            */
/* ------------------------------------------------------------------ */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k: number) => k * k * (3 - 2 * k);
const seg = (p: number, a: number, b: number) => smooth(clamp((p - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Déroulé. `E` : arrivée de la scène à l'écran (0 → 1), avant l'épinglage.
 * `P` : défilement pendant l'épinglage (0 → 1). Le personnage entre pendant
 * l'arrivée et ne quitte plus la scène : il n'y a jamais d'écran vide.
 */
const E = { enter: [0.25, 0.85], q1In: [0.72, 0.98] } as const;
const T = {
  q1Out: [0.16, 0.22],
  surprised: 0.2,
  aIn: [0.22, 0.28],
  name: [0.24, 0.42],
  affil: [0.42, 0.58],
  aOut: [0.72, 0.77],
  confusedAgain: 0.75,
  q2In: [0.77, 0.84],
} as const;

/** Points d'arrêt du bouton : la réponse complète, la seconde question, la suite de la page. */
const STEPS = [0.62, 0.9];
/** Temps sans défiler au bout duquel le personnage montre qu'il faut continuer. */
const IDLE_MS = 900;

const OFFSCREEN = -175; // en % de la largeur du personnage

/* ------------------------------------------------------------------ */
/* Le personnage                                                        */
/* ------------------------------------------------------------------ */

export const GUIDE_CSS = `
@keyframes cp-swing-a{from{transform:rotate(24deg)}to{transform:rotate(-24deg)}}
@keyframes cp-swing-b{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}
@keyframes cp-step{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes cp-bob{0%,100%{transform:translateY(0) rotate(var(--r,0deg))}50%{transform:translateY(-8px) rotate(calc(var(--r,0deg) + 5deg))}}
@keyframes cp-tilt{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}
@keyframes cp-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes cp-scratch{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
@keyframes cp-pop{0%{transform:scale(0)}70%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes cp-point{from{transform:rotate(-3deg)}to{transform:rotate(7deg)}}
@keyframes cp-down{0%,100%{transform:translateY(-3px)}50%{transform:translateY(5px)}}
@keyframes cp-ring{0%{transform:translate(-50%,-50%) scale(.55);opacity:.45}100%{transform:translate(-50%,-50%) scale(2.1);opacity:0}}
[data-walk="1"] .cp-leg-l{animation:cp-swing-a .55s ease-in-out infinite alternate}
[data-walk="1"] .cp-leg-r{animation:cp-swing-b .55s ease-in-out infinite alternate}
[data-walk="1"] .cp-arm-l{animation:cp-swing-b .55s ease-in-out infinite alternate}
[data-walk="1"] .cp-arm-r{animation:cp-swing-a .55s ease-in-out infinite alternate}
[data-walk="1"] .cp-body{animation:cp-step .275s ease-in-out infinite}
.cp-headwrap{transition:transform .9s cubic-bezier(.34,1.56,.64,1)}
[data-big="1"] .cp-headwrap{transform:scale(2.8)}
.cp-syms{transition:transform .9s cubic-bezier(.34,1.56,.64,1);transform-box:fill-box;transform-origin:center}
[data-big="1"] .cp-syms{transform:translateY(-112px) scale(1.15)}
.cp-head{animation:cp-tilt 3.2s ease-in-out infinite alternate}
.cp-eyes{animation:cp-blink 5s ease-in-out infinite}
.cp-scratch{animation:cp-scratch .8s ease-in-out infinite alternate}
.cp-point{animation:cp-point .7s ease-in-out infinite alternate}
.cp-down{animation:cp-down 1.3s ease-in-out infinite}
.cp-sym{animation:cp-bob 2.4s ease-in-out infinite}
.cp-pop{animation:cp-pop .4s ease-out both}
.cp-ringel{animation:cp-ring 4.5s ease-out infinite}
@media (prefers-reduced-motion:reduce){.cp-head,.cp-eyes,.cp-scratch,.cp-point,.cp-down,.cp-sym,.cp-ringel,[data-walk="1"] *{animation:none!important}}
`;

const SKIN = "#B97A4B";
const SHIRT = "#14532D";
const PANTS = "#1F2A37";
const HAIR = "#15110E";

export function Guide({ svgRef }: { svgRef: React.Ref<SVGSVGElement> }) {
  const arm = { stroke: SHIRT, strokeWidth: 22, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  return (
    <svg
      ref={svgRef}
      viewBox="0 -70 220 430"
      aria-hidden
      data-face="confused"
      data-arm="rest"
      data-walk="0"
      className="group/p h-full w-full overflow-visible"
    >
      <ellipse cx="110" cy="346" rx="58" ry="7" fill="#000" opacity=".16" />

      {/* Jambes */}
      <g className="cp-leg-l" style={{ transformOrigin: "96px 228px" }}>
        <rect x="84" y="222" width="24" height="112" rx="12" fill={PANTS} />
        <rect x="78" y="326" width="36" height="16" rx="8" fill="#0E1014" />
      </g>
      <g className="cp-leg-r" style={{ transformOrigin: "124px 228px" }}>
        <rect x="112" y="222" width="24" height="112" rx="12" fill={PANTS} />
        <rect x="106" y="326" width="36" height="16" rx="8" fill="#0E1014" />
      </g>

      <g className="cp-body">
        {/* Torse */}
        <path d="M70 152 Q70 128 92 126 H128 Q150 128 150 152 V234 H70 Z" fill={SHIRT} />
        <path d="M98 126 L110 148 L122 126 Z" fill="#fff" />
        <rect x="102" y="108" width="16" height="22" rx="6" fill={SKIN} />

        {/* Bras gauche : toujours le long du corps */}
        <g className="cp-arm-l" style={{ transformOrigin: "74px 148px" }}>
          <path d="M74 148 L62 222" {...arm} />
          <circle cx="61" cy="232" r="11" fill={SKIN} />
        </g>

        {/* Bras droit : repos, se gratte la tête, ou idée */}
        <g className="cp-arm-r hidden group-data-[arm=rest]/p:inline" style={{ transformOrigin: "146px 148px" }}>
          <path d="M146 148 L158 222" {...arm} />
          <circle cx="159" cy="232" r="11" fill={SKIN} />
        </g>

        {/* Tête : le calque extérieur sert à la faire grossir (data-big) */}
        <g className="cp-headwrap" style={{ transformOrigin: "110px 118px" }}>
        <g className="cp-head" style={{ transformOrigin: "110px 118px" }}>
          <circle cx="76" cy="88" r="6" fill={SKIN} />
          <circle cx="144" cy="88" r="6" fill={SKIN} />
          <circle cx="110" cy="84" r="34" fill={SKIN} />
          <path d="M74 80 Q72 44 110 42 Q148 44 146 80 Q134 60 110 60 Q86 60 74 80 Z" fill={HAIR} />
          <path d="M110 92 q-4 8 1 10" stroke="#9C6238" strokeWidth="2.5" strokeLinecap="round" fill="none" />

          {/* Sourcils */}
          <g stroke={HAIR} strokeWidth="4" strokeLinecap="round" fill="none">
            <g className="hidden group-data-[face=confused]/p:inline">
              <path d="M86 74 Q95 67 106 72" />
              <path d="M116 77 Q125 77 133 74" />
            </g>
            <g className="hidden group-data-[face=surprised]/p:inline">
              <path d="M86 68 Q96 59 107 66" />
              <path d="M113 66 Q124 59 134 68" />
            </g>
          </g>

          {/* Yeux */}
          <g className="cp-eyes" style={{ transformOrigin: "110px 88px" }}>
            <g className="hidden group-data-[face=confused]/p:inline">
              <circle cx="100" cy="89" r="4.2" fill="#16110d" />
              <circle cx="126" cy="89" r="4.2" fill="#16110d" />
            </g>
            <g className="hidden group-data-[face=surprised]/p:inline">
              <circle cx="97" cy="88" r="8.5" fill="#fff" stroke="#2b2118" strokeWidth="1.5" />
              <circle cx="123" cy="88" r="8.5" fill="#fff" stroke="#2b2118" strokeWidth="1.5" />
              <circle cx="98" cy="88" r="3.8" fill="#16110d" />
              <circle cx="124" cy="88" r="3.8" fill="#16110d" />
            </g>
          </g>

          {/* Bouche */}
          <path
            className="hidden group-data-[face=confused]/p:inline"
            d="M99 108 q5.5 -5 11 0 t11 0"
            stroke="#4a1717"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse className="hidden group-data-[face=surprised]/p:inline" cx="110" cy="108" rx="6.5" ry="8.5" fill="#4a1717" />
        </g>
        </g>

        {/* Se gratte la tête (devant la tête) */}
        <g className="hidden group-data-[arm=scratch]/p:inline" style={{ transformOrigin: "146px 148px" }}>
          <g className="cp-scratch" style={{ transformOrigin: "146px 148px" }}>
            <path d="M146 148 L192 138 L156 66" {...arm} />
            <circle cx="154" cy="58" r="11" fill={SKIN} />
          </g>
        </g>

        {/* Idée : le doigt levé */}
        <g className="hidden group-data-[arm=idea]/p:inline">
          <path d="M146 148 L184 124 L190 56" {...arm} />
          <circle cx="190" cy="46" r="11" fill={SKIN} />
          <rect x="186.5" y="20" width="7" height="28" rx="3.5" fill={SKIN} />
        </g>

        {/* Montre du doigt, vers le bas : « continuez par là » */}
        <g className="hidden group-data-[arm=point]/p:inline">
          <g className="cp-point" style={{ transformOrigin: "146px 148px" }}>
            <path d="M146 148 L186 164 L212 204" {...arm} />
            <circle cx="219" cy="214" r="11" fill={SKIN} />
            <path d="M222 219 L235 240" stroke={SKIN} strokeWidth="7" strokeLinecap="round" />
          </g>
        </g>

        {/* Points d'interrogation */}
        <g className="cp-syms hidden text-primary group-data-[face=confused]/p:inline" fill="currentColor" fontWeight={800} fontFamily="Georgia, serif">
          <text className="cp-sym" x="52" y="20" fontSize="40" style={{ ["--r" as string]: "-14deg", transformBox: "fill-box", transformOrigin: "center" }}>?</text>
          <text className="cp-sym" x="100" y="-8" fontSize="58" style={{ ["--r" as string]: "4deg", transformBox: "fill-box", transformOrigin: "center", animationDelay: ".5s" }}>?</text>
          <text className="cp-sym" x="150" y="22" fontSize="34" style={{ ["--r" as string]: "14deg", transformBox: "fill-box", transformOrigin: "center", animationDelay: "1s" }}>?</text>
        </g>

        {/* Point d'exclamation : « ça y est, je me souviens ! » */}
        <g className="hidden text-primary group-data-[face=surprised]/p:inline" fill="currentColor" stroke="currentColor">
          <g className="cp-pop" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
            <text x="97" y="10" fontSize="72" fontWeight={900} fontFamily="Georgia, serif" stroke="none">!</text>
            <g strokeWidth="4" strokeLinecap="round" fill="none">
              <path d="M62 26 L48 14" />
              <path d="M158 26 L172 14" />
              <path d="M54 46 L38 44" />
              <path d="M166 46 L182 44" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* La scène                                                            */
/* ------------------------------------------------------------------ */

export default function CreddaIdentityScene() {
  const t = useTranslations("HomePage.scene");
  const reduce = usePrefersReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const flyerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const solidRef = useRef<HTMLDivElement>(null);
  const personRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<SVGSVGElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const q1Ref = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);
  const q2Ref = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const affilRef = useRef<HTMLParagraphElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLButtonElement>(null);
  const floorRef = useRef<HTMLSpanElement>(null);

  const nameWords = t("answerName").split(" ");
  const affilWords = t("answerAffil").split(" ");

  useEffect(() => {
    if (reduce) return;
    const root = rootRef.current;
    const flyer = flyerRef.current;
    if (!root || !flyer) return;

    let raf = 0;
    let idle = true;
    let idleTimer = 0;
    let heroCard: HTMLElement | null = null;
    let lastFocus = "";
    let lastFace = "";
    let lastArm = "";
    let lastWalk = "";

    const setLayer = (el: HTMLElement | null, o: number) => {
      if (!el) return;
      el.style.opacity = String(o);
      el.style.transform = `translateY(${(1 - o) * 14}px)`;
      el.style.visibility = o > 0.02 ? "visible" : "hidden";
    };
    const setWords = (host: HTMLElement | null, a: number, b: number, P: number) => {
      if (!host) return;
      const ws = host.children;
      const n = ws.length;
      for (let i = 0; i < n; i++) {
        const s = a + ((b - a) * i) / n;
        const k = seg(P, s, s + 0.03);
        const el = ws[i] as HTMLElement;
        el.style.opacity = String(k);
        el.style.transform = `translateY(${(1 - k) * 10}px)`;
      }
    };

    const apply = () => {
      raf = 0;
      if (!heroCard || !heroCard.isConnected) heroCard = document.querySelector<HTMLElement>("[data-hero-card]");
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const lg = vw >= 1024;
      const sy = window.scrollY;
      const rc = root.getBoundingClientRect();

      /* --- La carte : du hero jusqu'au milieu de la scène, puis elle reste --- */
      if (heroCard) {
        const hr = heroCard.getBoundingClientRect();
        const natW = flyer.offsetWidth || 1;
        const s0 = hr.width / natW;
        const sEnd = lg ? 1.4 : Math.min(1.1, (vw - 32) / natW);
        const pinY = (lg ? 0.5 : 0.17) * vh;
        const S = Math.max(1, sy + rc.top);
        const e = smooth(clamp(sy / S));
        const targetY = rc.top > 0 ? rc.top + pinY : pinY - Math.max(0, vh - rc.bottom);
        const y = lerp(hr.top + hr.height / 2, targetY, e);
        const x = lerp(hr.left + hr.width / 2, vw / 2, e);
        const sc = lerp(s0, sEnd, e);
        flyer.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${sc})`;
        const show = sy > 2 && y > -220 && y < vh + 220;
        flyer.style.visibility = show ? "visible" : "hidden";
        heroCard.style.visibility = sy > 2 ? "hidden" : "visible";
      }

      /* --- Progression dans la scène épinglée --- */
      const P = clamp(-rc.top / Math.max(1, rc.height - vh));

      /* --- La carte en volume : un tour complet en venant du hero, un autre quand
             la réponse arrive, et un léger balancement entre les deux --- */
      if (solidRef.current) {
        const S = Math.max(1, sy + rc.top);
        const spin = 360 * seg(sy / S, 0.12, 0.92) + 360 * seg(P, 0.12, 0.25);
        const sway = Math.sin(P * Math.PI * 4) * 16 * (1 - seg(P, 0.96, 1));
        solidRef.current.style.transform = `rotateX(${Math.sin(clamp(sy / S) * Math.PI) * 14}deg) rotateY(${spin + sway}deg)`;
      }

      // Anneaux derrière la carte
      if (ringsRef.current) ringsRef.current.style.opacity = String(seg(P, 0, 0.06) * (1 - seg(P, 0.94, 1)));

      // Arrivée de la scène, avant qu'elle ne s'épingle
      const arrive = clamp((vh - rc.top) / vh);

      // Personnage : il entre en marchant, puis reste
      const enter = seg(arrive, E.enter[0], E.enter[1]);
      const walking = !idle && enter > 0 && enter < 1;
      if (personRef.current) personRef.current.style.transform = `translateX(${OFFSCREEN * (1 - enter)}%)`;

      // Invitation à défiler : dès qu'on s'arrête, tant que la scène est à l'écran
      const cue = idle && enter > 0.6 && rc.bottom > vh * 0.9;
      if (cueRef.current) cueRef.current.dataset.show = cue ? "1" : "0";
      if (floorRef.current) floorRef.current.style.transform = `scaleX(${P})`;

      const svg = guideRef.current;
      if (svg) {
        const face = P >= T.surprised && P < T.confusedAgain ? "surprised" : "confused";
        const armPose = cue ? "point" : walking ? "rest" : face === "confused" ? "scratch" : "idea";
        const walk = walking ? "1" : "0";
        if (face !== lastFace) svg.dataset.face = lastFace = face;
        if (armPose !== lastArm) svg.dataset.arm = lastArm = armPose;
        if (walk !== lastWalk) svg.dataset.walk = lastWalk = walk;
      }

      // Bulle : question, réponse, seconde question
      const q1 = seg(arrive, E.q1In[0], E.q1In[1]) * (1 - seg(P, T.q1Out[0], T.q1Out[1]));
      const a = seg(P, T.aIn[0], T.aIn[1]) * (1 - seg(P, T.aOut[0], T.aOut[1]));
      const q2 = seg(P, T.q2In[0], T.q2In[1]);
      setLayer(q1Ref.current, q1);
      setLayer(aRef.current, a);
      setLayer(q2Ref.current, q2);
      const vis = Math.min(1, q1 + a + q2);
      const bubble = bubbleRef.current;
      if (bubble) {
        bubble.style.opacity = String(vis);
        bubble.style.transform = `scale(${0.92 + 0.08 * vis})`;
        bubble.style.visibility = vis > 0.02 ? "visible" : "hidden";
      }
      const dots = dotsRef.current;
      if (dots) {
        const kids = dots.children;
        for (let i = 0; i < kids.length; i++) {
          const k = clamp(vis * 3 - i);
          (kids[i] as HTMLElement).style.opacity = String(k);
          (kids[i] as HTMLElement).style.transform = `scale(${k})`;
        }
      }

      // Mots de la réponse, un à un
      setWords(nameRef.current, T.name[0], T.name[1], P);
      setWords(affilRef.current, T.affil[0], T.affil[1], P);

      // Le logo concerné s'illumine pendant qu'on en parle
      const focus = P > T.name[0] && P < T.name[1] ? "credda" : P >= T.name[1] && P < T.aOut[0] ? "ulpgl" : "";
      if (focus !== lastFocus && cardRef.current) {
        lastFocus = focus;
        if (focus) cardRef.current.dataset.focus = focus;
        else delete cardRef.current.dataset.focus;
      }

      // Flèche bulle → carte
      if (arrowRef.current) {
        arrowRef.current.style.opacity = String(a);
        arrowRef.current.style.transform = `translateX(-50%) scaleY(${0.4 + 0.6 * a})`;
      }
    };

    const refresh = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onScroll = () => {
      idle = false;
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        idle = true;
        refresh();
      }, IDLE_MS);
      refresh();
    };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", refresh);
    // Les sections voisines se chargent à la demande : leur hauteur change, on remesure.
    const ro = new ResizeObserver(refresh);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", refresh);
      window.clearTimeout(idleTimer);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (heroCard) heroCard.style.visibility = "visible";
    };
  }, [reduce]);

  /** Le bouton avance jusqu'à l'étape suivante, puis jusqu'à la section d'après. */
  const goNext = () => {
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const course = root.offsetHeight - window.innerHeight;
    const now = (window.scrollY - top) / course;
    const step = STEPS.find((s) => s > now + 0.03);
    window.scrollTo({ top: step === undefined ? top + root.offsetHeight : top + step * course, behavior: "smooth" });
  };

  /* Mouvement réduit : une version fixe, sans voyage ni personnage animé. */
  if (reduce) {
    return (
      <section aria-labelledby="qui-sommes-nous" className="relative z-[25] border-b border-border bg-background px-6 py-20 text-center lg:py-28">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6">
          <IdentityCard />
          <h2 id="qui-sommes-nous" className="font-serif text-2xl font-bold leading-snug text-foreground sm:text-3xl">
            {t("answerName")}
          </h2>
          <p className="text-lg text-muted-foreground">{t("answerAffil")}</p>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground"
          >
            {t("cta")}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-label={t("kicker")} className="relative z-[25]">
      <style>{GUIDE_CSS}</style>
      <p className="sr-only">{t("sr")}</p>

      {/* Hauteur de défilement de la scène : le contenu reste épinglé pendant ce temps */}
      <div ref={rootRef} className="relative h-[360vh]">
        <div className="sticky top-0 h-screen overflow-hidden bg-background">
          {/* Cercles qui s'élargissent autour de la carte */}
          <div ref={ringsRef} aria-hidden className="pointer-events-none absolute left-1/2 top-[17%] h-0 w-0 opacity-0 lg:top-1/2">
            {[0, 1.5, 3].map((d) => (
              <span
                key={d}
                className="cp-ringel absolute left-0 top-0 h-[360px] w-[360px] rounded-full border border-primary/40"
                style={{ animationDelay: `${d}s` }}
              />
            ))}
          </div>

          {/* Le sol où marche le personnage : il se remplit à mesure qu'on avance */}
          <div aria-hidden className="absolute inset-x-0 bottom-[calc(10%+var(--ph)*0.03)] h-0.5 bg-foreground/10 [--ph:clamp(165px,27svh,250px)] lg:[--ph:clamp(300px,50vh,460px)]">
            <span ref={floorRef} style={{ transform: "scaleX(0)" }} className="block h-full origin-left bg-primary" />
          </div>

          <div className="relative mx-auto h-full max-w-[1100px] px-4 [--ph:clamp(165px,27svh,250px)] lg:[--ph:clamp(300px,50vh,460px)]">
            {/* Bulle de dialogue */}
            <div
              ref={bubbleRef}
              style={{ opacity: 0, visibility: "hidden" }}
              className="absolute left-1/2 top-[26%] w-[min(680px,calc(100%-2rem))] origin-bottom -translate-x-1/2 lg:top-[11%] lg:origin-bottom-left"
            >
              <div className="relative rounded-3xl bg-[#0E3B22] p-6 text-center text-white sm:p-9">
                <div className="grid">
                  {/* 1. La question */}
                  <div ref={q1Ref} style={{ opacity: 0, visibility: "hidden" }} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-2">
                    <p className="font-serif text-3xl font-semibold leading-tight tracking-[-0.02em] sm:text-5xl">{t("q1")}</p>
                  </div>

                  {/* 2. La réponse, mot après mot */}
                  <div ref={aRef} style={{ opacity: 0, visibility: "hidden" }} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-3">
                    <p ref={nameRef} className="text-center font-serif text-xl font-semibold leading-snug sm:text-3xl">
                      {nameWords.map((w, i) => (
                        <span key={i} className="inline-block" style={{ opacity: 0, marginRight: "0.28em" }}>
                          {w}
                        </span>
                      ))}
                    </p>
                    <p ref={affilRef} className="text-center text-sm leading-relaxed text-white/85 sm:text-lg">
                      {affilWords.map((w, i) => (
                        <span key={i} className="inline-block" style={{ opacity: 0, marginRight: "0.28em" }}>
                          {w}
                        </span>
                      ))}
                    </p>
                  </div>

                  {/* 3. La question suivante, et la porte vers À propos */}
                  <div ref={q2Ref} style={{ opacity: 0, visibility: "hidden" }} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-4">
                    <p className="font-serif text-2xl font-semibold leading-tight sm:text-4xl">{t("q2")}</p>
                    <Link
                      href="/about"
                      className="group/cta inline-flex items-center gap-2 rounded-md bg-white px-5 py-3.5 text-sm font-bold text-[#0E3B22] transition-colors hover:bg-[#DCFCE7] focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
                    >
                      {t("cta")}
                      <ArrowRight size={16} className="transition-transform group-hover/cta:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Flèche de la bulle vers la carte (pendant la réponse) */}
            <div
              ref={arrowRef}
              aria-hidden
              style={{ opacity: 0 }}
              className="absolute left-1/2 top-[36.5%] hidden h-10 w-px origin-top border-l-2 border-dashed border-primary lg:top-[38.5%] lg:block"
            >
              <svg viewBox="0 0 16 10" className="absolute -bottom-2 -left-[9px] h-2.5 w-4 text-primary" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 2 L8 8 L14 2" />
              </svg>
            </div>

            {/* Invitation à défiler, là où pointe le doigt du personnage */}
            <button
              ref={cueRef}
              type="button"
              data-show="0"
              onClick={goNext}
              className="group/cue absolute bottom-[calc(10%+var(--ph)*0.03+1.25rem)] left-[calc(2%+var(--ph)*0.62)] flex max-w-[11rem] flex-col items-start gap-3 text-left font-serif text-lg font-semibold leading-snug text-foreground transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background data-[show=0]:invisible data-[show=0]:translate-y-3 data-[show=0]:opacity-0 lg:max-w-none lg:text-2xl"
            >
              {t("scroll")}
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover/cue:scale-110 lg:h-14 lg:w-14">
                <ArrowDown aria-hidden className="cp-down h-6 w-6" />
              </span>
            </button>

            {/* Personnage + bulles de pensée */}
            <div
              ref={personRef}
              style={{ transform: `translateX(${OFFSCREEN}%)` }}
              className="absolute bottom-[10%] left-[2%] aspect-[220/430] h-[var(--ph)]"
            >
              <Guide svgRef={guideRef} />
              <div ref={dotsRef} aria-hidden className="pointer-events-none absolute inset-0">
                <span className="absolute left-[74%] top-[-4%] h-2.5 w-2.5 rounded-full bg-[#0E3B22] lg:h-3 lg:w-3" style={{ opacity: 0 }} />
                <span className="absolute left-[86%] top-[-12%] h-3.5 w-3.5 rounded-full bg-[#0E3B22] lg:h-5 lg:w-5" style={{ opacity: 0 }} />
                <span className="absolute left-[100%] top-[-22%] h-5 w-5 rounded-full bg-[#0E3B22] lg:h-7 lg:w-7" style={{ opacity: 0 }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* La carte voyageuse : même composant que celui du hero, positionnée au défilement */}
      <div ref={flyerRef} style={{ visibility: "hidden" }} className="pointer-events-none fixed left-0 top-0 z-[26] will-change-transform">
        {/* Un vrai objet : une face, un dos, et des couches qui font l'épaisseur */}
        <div className="[perspective:900px]">
          <div ref={solidRef} className="relative [transform-origin:50%_50%_-9px] [transform-style:preserve-3d]">
            {[-18, -15, -12, -9, -6, -3].map((z) => (
              <span key={z} aria-hidden className="absolute inset-0 rounded-md bg-[#14532D]" style={{ transform: `translateZ(${z}px)` }} />
            ))}
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center rounded-md bg-[#166534] font-serif text-3xl font-semibold tracking-[-0.03em] text-white [backface-visibility:hidden]"
              style={{ transform: "translateZ(-19px) rotateY(180deg)" }}
            >
              CREDDA
            </span>
            <IdentityCard ref={cardRef} className="relative !bg-background" />
          </div>
        </div>
      </div>
    </section>
  );
}
