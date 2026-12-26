import { getTranslations } from "next-intl/server";
import css from "./dossier.module.css";

const TONES = [
  "bg-[#86EFAC] text-[#052E16]",
  "bg-[#166534] text-white",
  "bg-[#052E16] text-white dark:bg-[#0C3D20]",
];
const TABS = ["lg:ml-0", "lg:ml-[33.33%]", "lg:ml-[66.66%]"];

/** Les domaines d'action, comme trois chemises rangées dans un tiroir. */
export default async function DomainFolders({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "ClinicalPage" });
  const r = await getTranslations({ locale, namespace: "CliniqueRequest" });
  const domains = t.raw("values") as { title: string; desc: string }[];

  return (
    <section aria-labelledby="domaines-titre" className="overflow-hidden bg-background pt-20 lg:pt-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-6 lg:px-10">
        <h2 id="domaines-titre" className="max-w-[12ch] font-serif text-4xl font-semibold leading-[1.04] tracking-[-0.025em] lg:text-6xl">
          {r("values.title")}
        </h2>
        <ul className="mt-12 lg:mt-4">
          {domains.map((d, i) => (
            <li
              key={d.title}
              className={`${css.rise} relative ${i ? "-mt-20 lg:-mt-36" : ""}`}
              style={{ "--from": `${3 + i * 2.5}rem` } as React.CSSProperties}
            >
              <h3
                className={`${TONES[i % 3]} ${TABS[i % 3]} w-fit max-w-full rounded-t-lg px-6 pb-1 pt-5 font-serif text-2xl font-semibold leading-tight lg:w-1/3 lg:px-8 lg:pt-6 lg:text-[2rem]`}
              >
                {d.title}
              </h3>
              <div className={`${TONES[i % 3]} -mt-px rounded-tr-lg px-6 pt-3 lg:rounded-t-lg lg:px-0 ${i < domains.length - 1 ? "pb-28 lg:pb-48" : "pb-14 lg:pb-20"} ${i === 0 ? "lg:rounded-tl-none" : ""} ${i === 2 ? "lg:rounded-tr-none" : ""}`}>
                <p className={`${TABS[i % 3]} text-lg leading-relaxed lg:w-1/3 lg:px-8 lg:text-xl`}>{d.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
