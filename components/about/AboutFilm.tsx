import { getTranslations } from "next-intl/server";
import AboutQuestion from "@/components/about/AboutQuestion";

/** Identifiant de la vidéo de présentation sur YouTube. */
const VIDEO_ID = "V-MVLqjQMIc";

/**
 * Film de présentation du CREDDA, dernière section de la page.
 *
 * La vidéo est hébergée sur YouTube (domaine « nocookie », pas de suivi avant
 * la lecture) et ne se charge que lorsque la section approche de l'écran : le
 * site ne porte plus de fichier vidéo.
 */
export default async function AboutFilm() {
  const a = await getTranslations("AboutPage");

  return (
    <section id="film" className="relative scroll-mt-24 bg-background px-6 py-24 text-foreground lg:py-32">
      <div className="container mx-auto max-w-5xl">
        <AboutQuestion n={6} question={a("q.film.question")} answer={a("q.film.answer")} className="mb-12" />

        {/* Lecteur centré, cadre sobre */}
        <div className="mx-auto max-w-4xl rounded-[1.75rem] bg-card p-2 ring-1 ring-border shadow-2xl shadow-black/15 dark:shadow-black/50 sm:p-3">
          <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?rel=0&modestbranding=1`}
              title={a("film.title")}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
        </div>

      </div>
    </section>
  );
}
