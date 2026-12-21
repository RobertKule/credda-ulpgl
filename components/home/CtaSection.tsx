"use client";

import React, { useRef } from "react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { m as motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { FormattedHTML } from "@/components/ui/FormattedHTML";
import ContactSwitch from "@/components/home/ContactSwitch";

export default function CtaSection() {
    const t = useTranslations('HomePage');
    const containerRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start end", "end start"]
    });

    const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1, 0.95]);
    const overlayOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.65, 0.45, 0.65]);

    return (
        <section
            ref={containerRef}
            className="relative min-h-[80vh] lg:min-h-[85vh] w-full flex items-center justify-center overflow-hidden bg-background py-24"
        >
            {/* BACKGROUND IMAGE */}
            <motion.div style={{ scale }} className="absolute inset-0 z-0">
                <Image
                    src="/images/home/cta.jpg"
                    alt=""
                    fill
                    className="object-cover scale-105"
                    quality={75}
                />

                {/* CLEAN OVERLAY */}
                <motion.div
                    style={{ opacity: overlayOpacity }}
                    className="absolute inset-0 bg-background/50 dark:bg-background/85"
                />
            </motion.div>

            {/* CTA CARD */}
            <div className="container relative z-10 px-6 flex justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 30, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="
                        max-w-3xl w-full
                        rounded-md
                        p-10 md:p-14

                        bg-background

                        border border-border/20
                        shadow-[0_30px_120px_-40px_rgba(0,0,0,0.35)]

                        flex flex-col items-center text-center

                        transition-all duration-500
                        hover:border-primary/30
                        hover:shadow-[0_40px_140px_-50px_rgba(0,0,0,0.45)]
                    "
                >
                    {/* BADGE */}
                    <motion.p
                        initial={{ opacity: 0, y: 8 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-[11px] md:text-xs font-black uppercase tracking-[0.35em] text-primary mb-8"
                    >
                        {t('cta.badge') ?? "REJOIGNEZ-NOUS"}
                    </motion.p>

                    {/* TITLE */}
                    <FormattedHTML
                        html={t.raw('cta.title')}
                        as="h2"
                        className="
                            text-3xl md:text-5xl lg:text-6xl
                            font-serif font-black
                            text-foreground
                            leading-[1.1]
                            tracking-tight
                            mb-10
                        "
                    />

                    {/* INTERRUPTEUR : « Get in touch » */}
                    <ContactSwitch
                        label={t('cta.switch.label')}
                        onLabel={t('cta.switch.on')}
                        hint={t('cta.switch.hint')}
                        href="/contact"
                    />

                    {/* SECONDAIRE */}
                    <Link
                        href="/about"
                        className="mt-7 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-foreground underline-offset-8 transition-colors hover:text-primary hover:underline"
                    >
                        {t('cta.about')}
                        <span aria-hidden>→</span>
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}