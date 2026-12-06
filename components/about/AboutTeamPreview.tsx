"use client";

import Image from "next/image";
import { m as motion } from "framer-motion";
import { ArrowUpRight, Users } from "lucide-react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";

const EASE = [0.16, 1, 0.3, 1] as const;

export interface TeamPreviewMember {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  role: string;
}

/** Aperçu de l'équipe : portraits légendés, suivis d'un renvoi à l'annuaire. */
export default function AboutTeamPreview({ members }: { members: TeamPreviewMember[] }) {
  const t = useTranslations("AboutPage.teamPreview");

  if (!members.length) return null;

  return (
    <section className="py-24 lg:py-32" id="equipe">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mb-12 lg:mb-16 max-w-xl"
        >
          <span className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">
            {t("badge")}
          </span>
          <h2 className="mt-4 font-serif text-3xl md:text-5xl font-bold leading-[1.1] tracking-tight text-foreground">
            {t("title")}
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {members.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: EASE }}
            >
              <Link
                href={`/team/${member.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                {member.image ? (
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center">
                    <Users size={48} strokeWidth={0.5} className="text-muted-foreground/20" />
                  </span>
                )}

                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                <span className="absolute inset-x-0 bottom-0 p-5">
                  <span className="block text-sm font-semibold text-white">{member.name}</span>
                  {member.role && (
                    <span className="mt-0.5 block text-[12px] text-white/65 line-clamp-2">{member.role}</span>
                  )}
                </span>
              </Link>
            </motion.div>
          ))}

          {/* Renvoi vers l'annuaire complet */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
            className="flex aspect-[4/5] flex-col justify-between rounded-2xl bg-primary/12 p-6 lg:p-7"
          >
            <p className="text-sm font-light leading-relaxed text-foreground/80">
              {t("cardText")}
            </p>
            <Link
              href="/team"
              className="group inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {t("button")}
              <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:rotate-45" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
