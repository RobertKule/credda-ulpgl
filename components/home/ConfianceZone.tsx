"use client";

import { useCallback, useEffect, useRef } from "react";
import { m as motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import TeamSection, { type TeamMember } from "@/components/home/TeamSection";
import TestimonialSection, { type Testimonial } from "@/components/home/TestimonialSection";

const SECTION_PAD = "w-full max-w-7xl mx-auto px-6 md:px-12 lg:px-16";
const PIN = 96; // distance sous le haut de l'écran pendant que le mot est épinglé
const BAND_PAD = 44; // marge au-dessus et en dessous du mot, dans la bande

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (k: number) => k * k * (3 - 2 * k);

interface Metrics {
  zoneTop: number; // position de la zone dans le document
  zoneH: number;
  wordH: number;
  vh: number;
  teamTop: number; // début de la scène de l'équipe, dans la zone
  teamH: number;
}

/**
 * Zone « équipe puis témoignages ». Un même mot, CREDDA, la traverse :
 *   1. Pendant que les portraits sortent, il naît en haut de l'écran, flou, et
 *      grandit jusqu'à être grand et net, derrière eux.
 *   2. Quand l'équipe a quitté l'écran, il se met à descendre derrière les
 *      témoignages, en resserrant ses lettres.
 *   3. Il se pose, blanc, dans une large bande verte juste avant la FAQ.
 * Sans animation (mouvement réduit), il est simplement posé dans la bande.
 */
export default function ConfianceZone({
  team,
  testimonials,
}: {
  team: TeamMember[];
  testimonials: Testimonial[];
}) {
  const t = useTranslations("HomePage.testimonials");
  const reduce = useReducedMotion();
  const hasTestimonials = testimonials.length > 0;

  const zoneRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const m = useRef<Metrics>({ zoneTop: 0, zoneH: 1, wordH: 0, vh: 800, teamTop: 0, teamH: 0 });

  const measure = useCallback(() => {
    const zone = zoneRef.current;
    const word = wordRef.current;
    if (!zone || !word) return;
    const zr = zone.getBoundingClientRect();
    const scene = zone.querySelector<HTMLElement>("[data-team-scene]");
    m.current = {
      zoneTop: zr.top + window.scrollY,
      zoneH: zone.offsetHeight,
      wordH: word.offsetHeight,
      vh: window.innerHeight,
      teamTop: scene ? scene.getBoundingClientRect().top - zr.top : 0,
      teamH: scene ? scene.offsetHeight : 0,
    };
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (zoneRef.current) ro.observe(zoneRef.current);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, team.length, hasTestimonials]);

  const { scrollY } = useScroll();

  /** Toute la chorégraphie, calculée depuis le défilement dans la zone (en px). */
  const state = useCallback((y: number) => {
    const { zoneTop, zoneH, wordH, vh, teamTop, teamH } = m.current;
    const s = y - zoneTop;
    const A1 = teamTop + Math.max(0, teamH - vh); // fin de l'épinglage de l'équipe
    const A0 = teamTop + Math.max(0, teamH - vh) * 0.68; // les portraits commencent à sortir
    const F = zoneH - wordH - (BAND_PAD + 24); // position finale du mot
    const sEnd = Math.max(A1 + 1, F - vh * 0.42);

    // Sortie de l'équipe : le mot est épinglé en haut de l'écran.
    const top =
      s <= A1
        ? Math.max(s, A0) + PIN
        : A1 + PIN + (F - (A1 + PIN)) * smooth(clamp((s - A1) / (sEnd - A1)));

    const grow = smooth(clamp((s - A0) / Math.max(1, A1 - A0)));
    const scale = 0.4 + 0.6 * grow;
    const blur = 22 * (1 - smooth(clamp((s - A0) / Math.max(1, (A1 - A0) * 0.9))));
    const fadeIn = smooth(clamp((s - A0) / Math.max(1, (A1 - A0) * 0.4)));
    const dim = smooth(clamp((s - A1) / (sEnd - A1)));
    const base = fadeIn * (0.2 - 0.09 * dim);
    const land = smooth(clamp((top - (F - wordH * 1.15)) / (wordH * 1.15)));
    const travel = smooth(clamp((s - A0) / Math.max(1, sEnd - A0)));
    return { top, scale, blur, base: base * (1 - land), white: land, travel, band: clamp((top - (F - wordH * 2.1)) / (wordH * 0.9)) };
  }, []);

  const y = useTransform(scrollY, (v) => state(v).top);
  const scale = useTransform(scrollY, (v) => state(v).scale);
  const filter = useTransform(scrollY, (v) => `blur(${state(v).blur.toFixed(1)}px)`);
  const baseOpacity = useTransform(scrollY, (v) => state(v).base);
  const whiteOpacity = useTransform(scrollY, (v) => state(v).white);
  const tracking = useTransform(scrollY, (v) => `${(0.22 - 0.2 * state(v).travel).toFixed(3)}em`);
  const bandOpacity = useTransform(scrollY, (v) => state(v).band);

  return (
    <div
      ref={zoneRef}
      style={{ "--word-h": "16.2vw", "--band-h": "calc(16.2vw + 88px)" } as React.CSSProperties}
      className="relative isolate overflow-clip bg-background"
    >
      {/* Bande horizontale large où le mot se pose */}
      {hasTestimonials && (
        <motion.div
          aria-hidden
          style={{ opacity: reduce ? 1 : bandOpacity }}
          className="absolute inset-x-0 bottom-0 z-0 h-[var(--band-h)] bg-gradient-to-br from-[#0E3B22] via-[#0A2A18] to-[#08150E]"
        >
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)", backgroundSize: "26px 26px" }}
          />
        </motion.div>
      )}

      {/* Le mot : une copie teintée (sur fond clair), une copie blanche (dans la bande) */}
      {hasTestimonials && (
        <motion.div
          ref={wordRef}
          aria-hidden
          style={reduce ? { bottom: BAND_PAD + 24 } : { y, scale, filter, transformOrigin: "50% 0%" }}
          className={`pointer-events-none absolute inset-x-0 z-[1] h-[var(--word-h)] select-none text-center ${reduce ? "" : "top-0"}`}
        >
          <motion.span
            style={reduce ? { opacity: 0, letterSpacing: "0.02em" } : { opacity: baseOpacity, letterSpacing: tracking }}
            className="absolute inset-0 block whitespace-nowrap font-serif text-[18vw] font-black leading-[0.9] text-primary"
          >
            CREDDA
          </motion.span>
          <motion.span
            style={reduce ? { opacity: 1, letterSpacing: "0.02em" } : { opacity: whiteOpacity, letterSpacing: tracking }}
            className="absolute inset-0 block whitespace-nowrap font-serif text-[18vw] font-black leading-[0.9] text-white"
          >
            CREDDA
          </motion.span>
        </motion.div>
      )}

      {/* Équipe */}
      <section id="team" className="relative z-10 p-4 lg:p-10">
        <div className={SECTION_PAD}>
          <TeamSection team={team} />
        </div>
      </section>

      {/* Témoignages */}
      <section id="testimonials" className="relative z-10">
        <TestimonialSection testimonials={testimonials} />
      </section>

      {hasTestimonials && (
        <p
          className="absolute inset-x-0 z-[2] px-6 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-white/70 sm:text-xs"
          style={{ bottom: BAND_PAD - 8 }}
        >
          {t("tagline")}
        </p>
      )}
    </div>
  );
}
