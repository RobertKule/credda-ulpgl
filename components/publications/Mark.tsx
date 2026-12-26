import { highlight } from "./library";

/** Texte dont les mots cherchés sont surlignés, comme au marqueur. */
export default function Mark({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;
  return (
    <>
      {highlight(text, words).map((part, i) =>
        part.hit ? (
          <mark key={i} className="bg-[#86EFAC] text-[#052E16]">{part.text}</mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  );
}
