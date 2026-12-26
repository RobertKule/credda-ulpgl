"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copie sans l'API moderne : navigateurs anciens ou page servie sans https. */
function legacyCopy(value: string) {
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

export default function CopyButton({ value, name, label, done }: { value: string; name: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (button: HTMLButtonElement) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      ok = legacyCopy(value);
      button.focus();
    }
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <span className="shrink-0">
      <button
        type="button"
        onClick={(e) => copy(e.currentTarget)}
        aria-label={name}
        className="inline-flex h-11 items-center gap-2 rounded-sm border border-current/45 px-3.5 text-[15px] font-medium transition-colors hover:border-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        <span className="max-sm:hidden">{copied ? done : label}</span>
      </button>
      <span role="status" className="sr-only">{copied ? done : ""}</span>
    </span>
  );
}
