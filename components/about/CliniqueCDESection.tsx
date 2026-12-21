"use client";

import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";
import AboutQuestion from "@/components/about/AboutQuestion";
import { Leaf, CloudRain, Trees, Factory, ArrowRight, Scale, type LucideIcon } from "lucide-react";
import WaveDivider from "@/components/shared/WaveDivider";
import { Link } from "@/navigation";

const EASE = [0.22, 1, 0.36, 1] as const;
const AXIS_ICONS: LucideIcon[] = [Leaf, CloudRain, Trees, Factory];

/**
 * Clinique de droit de l'environnement : l'image reste en fond, les quatre axes
 * sont quatre cartes carrées (titre en en-tête, contenu dans le corps), et la
 * section se clôt sur un message qui mène au formulaire de la Clinique.
 */
export default function CliniqueCDESection() {
  const t = useTranslations("AboutPage.cde");
  const q = useTranslations("AboutPage.q");
  const axes = t.raw("axes") as { title: string; desc: string }[];

  return (
    <section className="relative overflow-hidden py-36 lg:py-48">
      {/* Image de fond et voile. Elle dépasse en bas : la bande de légende incrustée
          dans la photo reste hors de la section. */}
      <div
        className="absolute inset-x-0 top-0 -bottom-28 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/home/cta.jpg')" }}
      />
      <div className="absolute inset-0 bg-black/60 dark:bg-black/75" />
      <WaveDivider position="top" className="z-10 text-background" />
      <WaveDivider position="bottom" className="z-10 text-background" />

      <div className="container relative z-10 mx-auto max-w-6xl px-6">
        <AboutQuestion dark n={5} question={q("clinic.question")} answer={q("clinic.answer")} />

        {/* Quatre cartes carrées : en-tête = titre, corps = contenu */}
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {axes.map((axis, i) => {
            const Icon = AXIS_ICONS[i % AXIS_ICONS.length];
            return (
              <motion.li
                key={axis.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                whileHover={{ y: -4, transition: { duration: 0.25 } }}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/20 bg-background shadow-xl shadow-black/30 transition-shadow duration-300 hover:shadow-2xl hover:shadow-primary/30"
              >
                <header className="relative flex h-[164px] flex-col justify-between overflow-hidden bg-gradient-to-br from-primary to-emerald-900 px-6 pb-5 pt-5 text-primary-foreground">
                  {/* Grand numéro en filigrane */}
                  <span aria-hidden className="pointer-events-none absolute -right-2 -top-5 select-none font-serif text-[6.5rem] font-black leading-none text-white/10 transition-transform duration-500 group-hover:-translate-x-1 group-hover:scale-110">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon size={20} />
                  </span>
                  <h3 className="relative mt-4 text-[15px] font-bold leading-snug">{axis.title}</h3>
                </header>
                <div className="relative flex-1 px-6 pb-7 pt-5">
                  <p className="text-sm font-light leading-relaxed text-muted-foreground">{axis.desc}</p>
                  {/* Filet qui se déploie au survol */}
                  <span aria-hidden className="absolute inset-x-6 bottom-0 h-[3px] origin-left scale-x-[0.18] rounded-full bg-primary transition-transform duration-500 group-hover:scale-x-100" />
                </div>
              </motion.li>
            );
          })}
        </ul>

        {/* Message de clôture */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
          className="mx-auto mt-12 flex max-w-4xl flex-col items-center gap-6 rounded-2xl border border-border/60 bg-background/85 p-6 text-center shadow-2xl shadow-black/30 backdrop-blur-xl dark:border-white/15 dark:bg-background/70 md:flex-row md:p-8 md:text-left"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Scale size={26} />
          </span>
          <div className="flex-1">
            <p className="font-serif text-xl font-bold leading-snug text-foreground md:text-2xl">{t("footer.title")}</p>
            <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">{t("footer.text")}</p>
          </div>
          <Link
            href="/clinique#demande"
            className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-primary px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/25 transition-transform hover:-translate-y-0.5"
          >
            {t("footer.button")}
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
