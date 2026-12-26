import { Fragment } from "react";
import styles from "./lecture.module.css";

export interface Section {
  title: string;
  content: string;
}

/** Les adresses e-mail du texte deviennent des liens. */
function avecLiens(texte: string) {
  return texte.split(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={`mailto:${part}`}>
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  );
}

/** Texte de référence (mentions légales, confidentialité) : intitulés en marge, texte dans la colonne de lecture. */
export default function PageTexte({
  titre,
  chapeau,
  sections,
  children,
}: {
  titre: string;
  chapeau: string;
  sections: Section[];
  children?: React.ReactNode;
}) {
  return (
    <article className={`${styles.page} ${styles.reference}`}>
      <header className={styles.ouverture}>
        <h1 className={styles.titre} data-longueur="court">
          {titre}
        </h1>
      </header>
      <div className={styles.grille}>
        <p className={styles.chapeau}>{chapeau}</p>
      </div>
      {sections.map((s) => (
        <section key={s.title} className={styles.article}>
          <h2>{s.title}</h2>
          <p>{avecLiens(s.content)}</p>
        </section>
      ))}
      {children}
    </article>
  );
}
