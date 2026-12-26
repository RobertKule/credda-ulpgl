import { getTranslations } from "next-intl/server";
import css from "./dossier.module.css";

/** Ligne d'écriture à la main, toujours identique d'un rendu à l'autre. */
function scribble(seed: number, width: number) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let x = 2;
  let d = "";
  while (x < width - 24) {
    const letters = 2 + Math.floor(rnd() * 6);
    d += `M${x.toFixed(1)} 15`;
    for (let i = 0; i < letters && x < width - 8; i++) {
      const w = 5.5 + rnd() * 3;
      const kind = rnd();
      const h = kind > 0.82 ? 12 : 5.5 + rnd();
      const n = (v: number) => v.toFixed(1);
      // Une boucle (e, l) ou une arche (n, m), reliées comme dans une écriture cursive.
      d +=
        kind > 0.5
          ? `c${n(w * 0.7)} ${n(-h * 0.2)} ${n(w * 0.95)} ${n(-h)} ${n(w * 0.5)} ${n(-h)}c${n(-w * 0.4)} 0 ${n(-w * 0.3)} ${n(h)} ${n(w * 0.5)} ${n(h)}`
          : `c${n(w * 0.1)} ${n(-h * 1.3)} ${n(w * 0.7)} ${n(-h * 1.3)} ${n(w * 0.7)} ${n(-h * 0.15)}c0 ${n(h * 0.2)} ${n(w * 0.15)} ${n(h * 0.15)} ${n(w * 0.3)} ${n(h * 0.15)}`;
      x += w;
    }
    x += 9;
  }
  return d;
}

const LETTER = [150, 330, 310, 336, 290, 322, 180];
const REPLY = [130, 300, 240, 110];

/** La même lettre à trois moments : écrite, annotée par l'équipe, suivie d'une réponse. */
function Writing({ stage }: { stage: number }) {
  const rows = stage === 2 ? REPLY : LETTER;
  return (
    <div aria-hidden className="relative w-full max-w-[22rem] space-y-2.5">
      {rows.map((w, i) => (
        <div key={i} className={`relative ${stage === 2 && i === 3 ? "ml-auto w-1/3" : ""}`}>
          {stage === 1 && (i === 2 || i === 4) && (
            <span
              className={`${css.line} absolute inset-y-0 -left-2 bg-[#86EFAC] dark:bg-[#166534]`}
              style={{ "--l": 2 + i / 2, width: `${(w / 340) * 100}%` } as React.CSSProperties}
            />
          )}
          <svg
            viewBox={stage === 2 && i === 3 ? "0 0 113 20" : "0 0 340 20"}
            className={`${css.line} relative block w-full ${stage === 2 ? "text-[var(--mark)]" : "text-foreground/75"}`}
            style={{ "--l": stage === 1 ? 0 : i } as React.CSSProperties}
          >
            <path d={scribble((stage === 2 ? 900 : 71) + i * 137, w)} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ))}
      {stage === 1 && (
        <svg viewBox="0 0 40 40" className={`${css.line} absolute -bottom-3 right-[12%] h-12 w-12 text-[var(--mark)]`} style={{ "--l": 6 } as React.CSSProperties}>
          <path d="M6 21 16 32 35 7" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

/** Ce que devient la demande : trois feuilles qui se posent l'une sur l'autre. */
export default async function CaseSheets({ locale }: { locale: string }) {
  const r = await getTranslations({ locale, namespace: "CliniqueRequest" });
  const steps = r.raw("steps.items") as { title: string; desc: string }[];

  return (
    <section id="etapes" aria-labelledby="etapes-titre" className="scroll-mt-20 px-3 py-20 sm:px-6 lg:px-10 lg:py-32">
      <div className="mx-auto grid max-w-[1360px] gap-10 lg:grid-cols-[4fr_8fr] lg:gap-16">
        <div className="px-2 lg:sticky lg:top-28 lg:self-start lg:px-0">
          <h2 id="etapes-titre" className="text-balance font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.025em] lg:text-[3.4rem]">
            {r("steps.title")}
          </h2>
        </div>
        <ol className="flex flex-col gap-4">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`${css.sheet} ${css.paper} flex flex-col shadow-[0_-10px_30px_-18px_rgba(5,46,22,0.35)]`}
              style={{ "--i": i } as React.CSSProperties}
            >
              <h3 className="flex h-17 shrink-0 items-center gap-4 border-b border-[var(--edge)] px-5 font-serif text-2xl font-semibold tracking-[-0.015em] sm:px-10 lg:text-[2rem]">
                <span className="text-[var(--mark)]">{i + 1}.</span>
                {s.title}
              </h3>
              <div className="grid flex-1 items-center gap-8 px-5 py-7 sm:grid-cols-2 sm:gap-12 sm:px-10">
                <p className="text-lg leading-relaxed lg:text-[1.35rem] lg:leading-[1.55]">{s.desc}</p>
                <Writing stage={i} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
