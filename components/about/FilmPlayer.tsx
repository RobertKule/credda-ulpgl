"use client";

import { useState } from "react";
import Image from "next/image";
import { PRESENTATION_VIDEO_ID } from "@/lib/presentation-video";

/** L'image d'abord ; le lecteur YouTube (plus d'un mégaoctet) n'est chargé qu'à la demande. */
export default function FilmPlayer({ title, watch }: { title: string; watch: string }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${PRESENTATION_VIDEO_ID}?autoplay=1&rel=0`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group absolute inset-0 block h-full w-full overflow-hidden text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
    >
      <Image src={`https://img.youtube.com/vi/${PRESENTATION_VIDEO_ID}/maxresdefault.jpg`} alt="" fill sizes="(min-width:1024px) 84vw, 90vw" className="object-cover" />
      <span className="absolute bottom-0 left-0 flex items-center gap-4 bg-[#166534] px-5 py-4 text-base font-semibold text-white transition-colors group-hover:bg-[#052E16] lg:px-9 lg:py-7 lg:text-xl">
        <svg aria-hidden viewBox="0 0 20 20" className="h-5 w-5 fill-current transition-transform duration-300 group-hover:translate-x-1 lg:h-7 lg:w-7">
          <path d="M3 1.5 18 10 3 18.5Z" />
        </svg>
        {watch}
      </span>
    </button>
  );
}
