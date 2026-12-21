"use client";

import { m as motion } from "framer-motion";
import { ArrowRight, BookOpen, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/navigation";
import AboutQuestion from "@/components/about/AboutQuestion";

/** Question 7, la dernière : on ne trouve pas sa réponse ? On écrit au centre. */
export default function AboutMore() {
  const q = useTranslations("AboutPage.q");
  return (
    <section className="border-t border-border/60 bg-gradient-to-b from-background to-primary/[0.06] px-6 pb-28 pt-24 lg:pb-36 lg:pt-32">
      <div className="container mx-auto max-w-4xl">
        <AboutQuestion n={7} question={q("more.question")} answer={q("more.answer")} className="mb-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              href="/contact"
              className="group inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
            >
              <Mail size={16} aria-hidden />
              {q("more.contact")}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/publications"
              className="inline-flex items-center gap-3 rounded-full border border-border bg-card px-7 py-4 text-xs font-bold uppercase tracking-widest text-foreground transition hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
            >
              <BookOpen size={16} aria-hidden />
              {q("more.publications")}
            </Link>
          </motion.div>
        </AboutQuestion>
      </div>
    </section>
  );
}
