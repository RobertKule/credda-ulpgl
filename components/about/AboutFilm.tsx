import { getTranslations } from "next-intl/server";
import FilmPlayer from "@/components/about/FilmPlayer";
import { PAD, TITLE, Way } from "@/components/about/Way";

/** Étape 6 : le film de présentation, le long de la route. */
export default async function AboutFilm() {
  const t = await getTranslations("AboutPage");
  return (
    <section id="film" className={`relative scroll-mt-20 pt-20 lg:pt-40 ${PAD}`}>
      <div className="relative lg:pl-[16%] lg:pt-20">
        <Way className="left-0 top-0 hidden lg:block" />
        <h2 className={`${TITLE} text-5xl leading-[0.98] lg:text-[5.5rem]`}>{t("q.film.question")}</h2>
        <p className="mt-5 text-lg leading-relaxed lg:text-xl">{t("q.film.answer")}</p>
        <div className="relative -mr-5 mt-10 aspect-video bg-black sm:-mr-8 lg:-mr-12 lg:mt-14">
          <FilmPlayer title={t("film.title")} watch={t("film.watch")} />
        </div>
      </div>
    </section>
  );
}
