"use client";

import { useEffect, useRef, useState } from "react";
import { Guide } from "@/components/home/CreddaIdentityScene";
import s from "@/components/about/about.module.css";

/** Le personnage attend au bout de la route. Ses gestes s'arrêtent dès qu'il sort de l'écran. */
export default function RoadEnd({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    svg.current?.setAttribute("data-arm", "scratch");
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className={`${live ? "" : s.still} text-primary dark:[&_text]:fill-[#86EFAC] ${className}`}>
      <Guide svgRef={svg} />
    </div>
  );
}
