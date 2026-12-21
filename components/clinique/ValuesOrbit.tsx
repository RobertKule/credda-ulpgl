"use client";

import { Scale, Leaf, MapPin, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import OrbitDiagram, { type OrbitItem } from "@/components/shared/OrbitDiagram";

const ICONS: LucideIcon[] = [Scale, Leaf, MapPin];

/** Domaines d'action de la Clinique juridique, présentés en diagramme orbital. */
export default function ValuesOrbit() {
  const t = useTranslations("ClinicalPage");
  const r = useTranslations("CliniqueRequest");
  return (
    <OrbitDiagram
      items={t.raw("values") as OrbitItem[]}
      icons={ICONS}
      idleTitle={r("values.title")}
      idleHint={r("values.hint")}
    />
  );
}
