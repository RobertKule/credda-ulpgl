import Image from "next/image";
import { getTranslations } from "next-intl/server";
import AboutDomains from "@/components/about/AboutDomains";
import { PAD, Stop, TITLE, Way } from "@/components/about/Way";

interface Trade {
  id: string;
  title: string;
  desc: string;
  tools?: string[];
}

/** Étape 2 : la question reste à gauche, les cinq métiers défilent le long de la route, puis les grands domaines et les sujets d'étude. */
export default async function AboutTrades() {
  const t = await getTranslations("AboutPage");
  const trades = t.raw("mission.items") as Trade[];
  const themes = t.raw("mission.themes") as string[];

  return (
    <section id="expertises" className={`relative scroll-mt-20 pt-10 lg:pt-16 ${PAD}`}>
      <div className="relative lg:grid lg:grid-cols-12">
        <Way className="left-[41.666%] top-0 hidden lg:block" />
        <div className="lg:col-span-5 lg:pr-16 lg:pt-16">
          <div className="lg:sticky lg:top-32">
            <h2 className={`${TITLE} text-5xl leading-[0.98] lg:text-[clamp(4.5rem,6.6vw,7.5rem)]`}>{t("q.what.question")}</h2>
            <p className="mt-6 max-w-[28ch] text-lg leading-relaxed lg:text-xl">{t("q.what.answer")}</p>
          </div>
        </div>
        <ul className="mt-14 space-y-14 lg:col-span-7 lg:mt-0 lg:space-y-28 lg:pl-20 lg:pt-28">
          {trades.map((trade) => (
            <li key={trade.id} className="relative">
              <Stop className="-left-[39px] top-2 lg:-left-[91px] lg:top-5" />
              <h3 className={`${TITLE} text-3xl leading-[1.05] lg:text-6xl`}>{trade.title}</h3>
              <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-foreground/80 lg:mt-6 lg:text-lg">{trade.desc}</p>
              {trade.tools && (
                <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-foreground/80">
                  <span className="font-semibold text-foreground">{t("mission.tools_title")}</span>
                  {" "}
                  {trade.tools.join(", ")}.
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>

      <AboutDomains />

      <div className="relative mt-20 lg:mt-28 lg:grid lg:grid-cols-12 lg:pt-20">
        <Way className="left-[62.5%] top-0 hidden lg:block" />
        <div className="relative -mr-5 aspect-[4/3] overflow-hidden sm:-mr-8 lg:col-span-7 lg:-ml-12 lg:mr-0 lg:aspect-auto lg:min-h-[38rem]">
          <Image src="/images/hero/profKenedyWithEtudiant3.jpeg" alt={t("alt.youth")} fill sizes="(min-width:1024px) 58vw, 90vw" className="object-cover" />
        </div>
        <div className="mt-10 lg:col-span-4 lg:col-start-9 lg:mt-0 lg:self-end">
          <h3 className="text-lg font-semibold">{t("mission.themes_title")}</h3>
          <ul className="mt-4 border-t border-foreground/20">
            {themes.map((theme) => (
              <li key={theme} className="border-b border-foreground/20 py-2.5 font-serif text-lg leading-snug lg:text-xl">
                {theme}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
