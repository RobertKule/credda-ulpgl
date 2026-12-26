"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { TEXT_LINK } from "@/components/home/motion";
import css from "./letter.module.css";

export interface Letter {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/**
 * Après l'envoi. La confirmation est lisible tout de suite et reste ; dessous,
 * la lettre se plie, entre dans l'enveloppe et part (CSS seul, une fois), puis
 * laisse la place à la copie de ce qui a été écrit.
 */
export default function SentLetter({ letter, onAgain }: { letter: Letter; onAgain: () => void }) {
  const t = useTranslations("ContactPage");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="px-2 pt-24 text-white sm:px-0 lg:pb-40 lg:pl-40 lg:pt-20">
      <h2 ref={heading} tabIndex={-1} className="scroll-mt-20 font-serif text-4xl font-semibold leading-[1.05] tracking-[-0.025em] text-balance focus:outline-none sm:text-5xl lg:scroll-mt-28 lg:text-6xl">
        {t("sent.title")}
      </h2>
      <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/85">{t("sent.desc")}</p>

      <div className="mt-6 grid items-start sm:mt-10 [&>*]:[grid-area:1/1]">
        <div className={css.scene} aria-hidden>
          <div className={css.parcel}>
            <div className={css.back} />
            <div className={css.flap} />
            <div className={css.letter}>
              <div className={`${css.panel} ${css.top} p-5 sm:p-7`}>
                <Image src="/logocredda.png" alt="" width={30} height={38} />
                <p className="mt-4 truncate font-serif text-lg font-semibold">{letter.subject}</p>
              </div>
              <div className={`${css.panel} ${css.middle} px-5 pt-2 sm:px-7 sm:pt-0`}>
                <p className="line-clamp-3 sm:line-clamp-4 text-[15px] leading-7 wrap-anywhere">{letter.message}</p>
              </div>
              <div className={`${css.panel} ${css.bottom} p-5 text-right sm:p-7`}>
                <p className="truncate font-serif text-2xl italic">{letter.name}</p>
              </div>
            </div>
            <div className={css.pocket} />
            <div className={css.seal}>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#166534]">
                <Image src="/logocredda.png" alt="" width={24} height={30} className="brightness-0 invert" />
              </span>
            </div>
          </div>
        </div>

        <div className={`${css.copy} max-w-xl`}>
          <h3 className="border-b border-white/30 pb-3 text-base font-semibold text-[#86EFAC]">{t("sent.copy")}</h3>
          <p className="mt-5 font-serif text-2xl font-semibold leading-snug wrap-anywhere">{letter.subject}</p>
          <p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed text-white/85 wrap-anywhere" tabIndex={0} role="group" aria-label={t("form.message")}>
            {letter.message}
          </p>
          <p className="mt-5 font-serif text-xl italic wrap-anywhere">{letter.name}</p>
          <p className="mt-1 text-white/85 wrap-anywhere">{t("sent.replyTo")} {letter.email}</p>
          <button type="button" onClick={onAgain} className={`${TEXT_LINK} mt-6 min-h-11 text-[#86EFAC]`}>
            {t("sent.again")}
          </button>
        </div>
      </div>
    </div>
  );
}
