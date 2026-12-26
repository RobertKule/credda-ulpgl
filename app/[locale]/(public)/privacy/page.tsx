import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import PageTexte, { type Section } from "@/components/lecture/PageTexte";
import styles from "@/components/lecture/lecture.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PrivacyPage" });
  return { title: t("header.title"), description: t("header.description") };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PrivacyPage" });
  return (
    <PageTexte titre={t("header.title")} chapeau={t("header.description")} sections={t.raw("sections") as Section[]}>
      <section className={styles.article}>
        <h2>{t("footer.title")}</h2>
        <div>
          <p>{t("footer.description")}</p>
          <a className={styles.bouton} href="mailto:creddaulpgl2006@gmail.com">
            {t("footer.cta")}
          </a>
        </div>
      </section>
    </PageTexte>
  );
}
