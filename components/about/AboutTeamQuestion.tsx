import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/navigation";
import { LINK, PAD, TITLE, Way } from "@/components/about/Way";

/** Étape 4 : la route passe derrière la photo ; la réponse complète est sur la page équipe. */
export default async function AboutTeamQuestion() {
  const t = await getTranslations("AboutPage.q.team");
  const alt = await getTranslations("AboutPage.alt");
  return (
    <section id="equipe" className={`relative scroll-mt-20 py-20 lg:py-36 ${PAD}`}>
      <div className="relative flex flex-col-reverse gap-12 lg:grid lg:grid-cols-12 lg:gap-0">
        <div className="lg:col-span-5 lg:self-center lg:pl-16 lg:pr-4 xl:pl-24 xl:pr-10">
          <h2 className={`${TITLE} text-5xl leading-[0.98] lg:text-[clamp(3.2rem,5.2vw,4.75rem)]`}>{t("question")}</h2>
          <p className="mt-6 max-w-[30ch] text-lg leading-relaxed lg:text-xl">{t("answer")}</p>
          <Link href="/team" className={`${LINK} mt-8 text-primary dark:text-[#86EFAC]`}>
            {t("button")}
            <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="relative -mr-5 aspect-[4/3] overflow-hidden sm:-mr-8 lg:col-span-7 lg:-mr-12">
          <Image src="/images/foret.jpeg" alt={alt("team")} fill sizes="(min-width:1024px) 58vw, 90vw" className="object-cover" />
        </div>
        <Way className="left-[72%] top-[88%] hidden lg:block" />
      </div>
    </section>
  );
}
