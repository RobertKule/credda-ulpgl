"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

/** Référence de l'article, à sélectionner ou à copier d'un geste. */
export default function CitationButton({ citation }: { citation: string }) {
  const t = useTranslations("PublicationDetailPage.citation");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* presse-papiers indisponible : la référence reste sélectionnable à côté */
    }
  };

  return (
    <button type="button" onClick={handleCopy}>
      <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
    </button>
  );
}
