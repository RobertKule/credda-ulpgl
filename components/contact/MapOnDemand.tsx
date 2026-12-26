"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

/** La carte Google pèse lourd : elle n'est demandée que si la personne la veut. */
export default function MapOnDemand({ src, title, code, note, show }: { src: string; title: string; code: string; note: string; show: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative h-[340px] sm:h-[420px] bg-[#DDE8DE] lg:h-[560px] dark:bg-[#10271A]">
      {open ? (
        <iframe
          ref={(el) => el?.focus({ preventScroll: true })}
          title={title}
          src={src}
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
      ) : (
        <div className="flex h-full flex-col justify-between p-6 sm:p-10 lg:p-14">
          <div>
            <p className="font-serif text-[clamp(3.25rem,9vw,8.5rem)] font-semibold leading-none tracking-[-0.045em] text-[#052E16] dark:text-[#86EFAC]">{code}</p>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-[#052E16] dark:text-foreground">{note}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-13 items-center gap-3 self-start rounded-md bg-[#052E16] px-6 text-base font-semibold text-white transition-colors hover:bg-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-[#052E16] focus-visible:ring-offset-2 dark:bg-primary dark:focus-visible:ring-[#86EFAC]"
          >
            <MapPin size={18} aria-hidden />
            {show}
          </button>
        </div>
      )}
    </div>
  );
}
