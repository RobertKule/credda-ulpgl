"use client";

import { m as motion } from "framer-motion";
import { ArrowRight, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import AboutQuestion from "@/components/about/AboutQuestion";

/** Question 4 : qui est derrière le centre. La réponse mène à la page équipe. */
export default function AboutTeamQuestion() {
  const q = useTranslations("AboutPage.q");
  return (
    <section id="equipe" className="scroll-mt-24 px-6 pb-24 pt-8 lg:pb-32">
      <div className="container mx-auto max-w-4xl">
        <AboutQuestion n={4} question={q("team.question")} answer={q("team.answer")} className="mb-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9"
          >
            <Link
              href="/team"
              className="group inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
            >
              <Users size={16} aria-hidden />
              {q("team.button")}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </AboutQuestion>
      </div>
    </section>
  );
}
