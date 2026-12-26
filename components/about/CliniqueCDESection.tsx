import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/navigation";
import { LINK, PAD, Stop, TITLE, Way } from "@/components/about/Way";

/** Étape 5 : sous les arbres, la route distribue les quatre fronts de la clinique, à gauche et à droite. */
export default async function CliniqueCDESection() {
  const t = await getTranslations("AboutPage");
  const axes = t.raw("cde.axes") as { title: string; desc: string }[];

  return (
    <section id="cde" data-dark className={`relative scroll-mt-16 py-20 text-white lg:pb-0 lg:pt-36 ${PAD}`}>
      <div aria-hidden className="absolute inset-0 -z-20 bg-[#052E16]" />

      <div className="lg:w-[66%]">
        <h2 className={`${TITLE} text-5xl leading-[0.98] sm:text-6xl lg:text-[7rem]`}>{t("q.clinic.question")}</h2>
        <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-white/85 lg:mt-8 lg:text-xl">{t("q.clinic.answer")}</p>
      </div>

      <ul className="relative mt-14 space-y-12 lg:mt-20 lg:space-y-0 lg:pt-24">
        <Way className="left-1/2 top-0 hidden lg:block" />
        {axes.map((axis, i) => (
          <li key={axis.title} className={`relative lg:w-1/2 ${i % 2 ? "lg:ml-[50%] lg:pl-20" : "lg:pr-20 lg:text-right"} ${i ? "lg:-mt-6" : ""}`}>
            <Stop dark className={`-left-[39px] top-1.5 lg:top-3 ${i % 2 ? "lg:-left-[11px]" : "lg:-right-[11px] lg:left-auto"}`} />
            <h3 className={`${TITLE} text-3xl leading-[1.08] lg:text-5xl`}>{axis.title}</h3>
            <p className={`mt-4 max-w-[42ch] text-base leading-relaxed text-white/80 lg:text-lg ${i % 2 ? "" : "lg:ml-auto"}`}>{axis.desc}</p>
          </li>
        ))}
      </ul>

      <div className="mt-16 lg:mt-24 lg:grid lg:grid-cols-2">
        <div className="relative -mr-5 aspect-[16/9] overflow-hidden sm:-mr-8 lg:-ml-12 lg:mr-20 lg:aspect-[7/5]">
          {/* Le cadre dépasse en bas : la légende incrustée dans la photo reste hors champ */}
          <div className="absolute inset-x-0 -bottom-[16%] top-0">
            <Image src="/images/about/surlaClinique.jpg" alt={t("alt.clinic")} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
          </div>
        </div>
        <div className="mt-10 lg:mt-0 lg:self-center lg:py-16 lg:pl-20">
          <p className={`${TITLE} text-3xl leading-[1.1] lg:text-[2.75rem]`}>{t("cde.footer.title")}</p>
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-white/85">{t("cde.footer.text")}</p>
          <Link href="/clinique#demande" className={`${LINK} mt-8 text-[#86EFAC]`}>
            {t("cde.footer.button")}
            <ArrowRight aria-hidden className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
