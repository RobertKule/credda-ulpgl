import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/navigation";
import RoadEnd from "@/components/about/RoadEnd";
import { LINK, PAD, TITLE, Way } from "@/components/about/Way";

/** Étape 7 : la route s'arrête aux pieds du personnage. On n'a pas sa réponse ? On écrit au centre. */
export default async function AboutContact() {
  const t = await getTranslations("AboutPage.q.more");
  const arrow = <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />;
  return (
    <section className={`relative pb-20 pt-24 lg:pb-32 lg:pt-44 ${PAD}`}>
      <div className="relative pb-52 lg:flex lg:justify-between lg:pb-16 lg:pl-[16%]">
        <div>
          <h2 className={`${TITLE} text-5xl leading-[0.95] sm:text-6xl lg:max-w-[6.5em] lg:text-[clamp(5.5rem,9.4vw,8.5rem)]`}>{t("question")}</h2>
          <p className="mt-6 text-lg leading-relaxed lg:mt-8 lg:text-2xl">{t("answer")}</p>
          <div className="mt-8 flex flex-col items-start gap-x-12 gap-y-4 sm:flex-row">
            <Link href="/contact" className={`${LINK} text-primary dark:text-[#86EFAC]`}>
              {t("contact")}
              {arrow}
            </Link>
            <Link href="/publications" className={LINK}>
              {t("publications")}
              {arrow}
            </Link>
          </div>
        </div>
        <RoadEnd className="absolute bottom-[-5px] right-6 h-[172px] w-[88px] lg:bottom-[-14px] lg:right-[4%] lg:h-[391px] lg:w-[200px]" />
        <Way className="bottom-0 right-[68px] lg:right-[calc(4%+100px)]" />
      </div>
    </section>
  );
}
