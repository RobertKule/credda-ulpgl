import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ON_ROAD, PAD, Stop, TITLE, Way } from "@/components/about/Way";

/** Étape 1 : la route part de Goma, en 2008, puis descend en trois marches (origine, méthode, rôle). */
export default async function AboutHero() {
  const t = await getTranslations("AboutPage");
  const steps = t.raw("pillars.items") as { title: string; desc: string }[];

  return (
    <section className={`relative pb-20 pt-32 lg:pb-32 lg:pt-36 ${PAD}`}>
      <h1 className={`${TITLE} max-w-[9.5em] text-[16vw] sm:text-[clamp(4rem,11vw,11.5rem)] leading-[0.92]`}>{t("q.who.question")}</h1>

      <div className="relative mt-12 lg:mt-14">
        <Way className="-left-7 top-[14px] lg:hidden" />
        <Way className="left-0 top-0 hidden lg:block" />
        <Way className="left-[41%] top-0 hidden lg:block" />
        <Stop className={`top-[3px] lg:-top-[11px] ${ON_ROAD}`} />

        <div className="lg:grid lg:grid-cols-12">
          <div className="lg:col-span-4 lg:pt-10">
            <p className="font-serif text-xl font-semibold lg:text-2xl">{t("hero.start")}</p>
            <p className="mt-5 max-w-[34ch] text-lg leading-relaxed lg:text-xl">{t("q.who.answer")}</p>
          </div>
          <div className="relative -mr-5 mt-10 aspect-[16/9] overflow-hidden sm:-mr-8 lg:col-span-7 lg:col-start-6 lg:-mr-12 lg:mt-0">
            {/* Le cadre dépasse : le plafond et la légende incrustée restent hors champ */}
            <div className="absolute -bottom-[14%] -top-[24%] inset-x-0">
              <Image src="/images/about/gouvernement1.jpg" alt={t("alt.hero")} fill preload sizes="(min-width:1024px) 68vw, 105vw" className="object-cover" />
            </div>
          </div>
        </div>
      </div>

      <ol id="centre" className="relative mt-20 scroll-mt-28 space-y-14 lg:mt-24 lg:grid lg:grid-cols-3 lg:gap-x-16 lg:space-y-0 lg:pt-28">
        <Way className="left-0 top-0 hidden lg:block" />
        {steps.map((step, i) => (
          <li key={step.title} className={`relative lg:pt-12 ${["", "lg:mt-44", "lg:mt-[22rem]"][i]}`}>
            {/* La route passe au-dessus de chaque marche, puis descend dans l'intervalle */}
            <Way className={`top-0 hidden lg:block ${i < 2 ? "left-[calc(100%+2rem)]" : "left-full"}`} />
            <Stop className={`top-2 lg:-top-[11px] lg:left-0 ${ON_ROAD}`} />
            <h2 className={`${TITLE} text-3xl leading-[1.1] lg:text-[2.6rem]`}>{step.title}</h2>
            <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-foreground/80 lg:pr-8 lg:text-lg">{step.desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
