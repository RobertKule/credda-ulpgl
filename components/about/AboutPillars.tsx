"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;

interface Pillar {
  label: string;
  title: string;
  desc: string;
}

/** Trois entrées sur la genèse, la méthode et le rôle du centre. */
export default function AboutPillars() {
  const t = useTranslations("AboutPage.pillars");
  const items = t.raw("items") as Pillar[];

  return (
    <section className="py-24 lg:py-32">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Entrées */}
          <div>
            {items.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
                className="border-t border-border/50 py-8 first:border-t-0 first:pt-0"
              >
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50">
                  {item.label}
                </span>
                <h3 className="mt-3 font-serif text-xl md:text-2xl font-bold leading-snug text-foreground">
                  {item.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm font-light leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Visuel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE }}
            className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted/40"
          >
            <Image
              src="/images/hero/seanceCredda.jpg"
              alt=""
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
