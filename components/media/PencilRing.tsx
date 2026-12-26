import s from "./contact.module.css";

/** Le cercle au crayon gras que le photographe trace autour de la vue retenue. */
export default function PencilRing() {
  const d = "M58 3 C24 -3 2 16 2 49 C2 83 24 99 53 98 C83 97 99 78 98 47 C97 17 74 1 41 6";
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={s.ring}>
      <path d={d} fill="none" stroke="#052E16" strokeOpacity="0.55" strokeWidth="8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <path d={d} fill="none" stroke="#86EFAC" strokeWidth="4.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
