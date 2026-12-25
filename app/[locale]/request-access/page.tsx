import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import RequestAccessForm from "@/components/auth/RequestAccessForm";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "RequestAccessPage" });
  return { title: t("title"), description: t("intro") };
}

export default async function RequestAccessPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "RequestAccessPage" });
  const steps = t.raw("steps") as { title: string; text: string }[];

  return (
    <main className="flex flex-col bg-background lg:min-h-[calc(100svh-5rem)] lg:flex-row">
      {/* L'équipe, et ce qui se passe après l'envoi */}
      <aside className="relative lg:w-[42%]">
        <div aria-hidden className="absolute inset-0 hidden bg-[#22804A] lg:block lg:[clip-path:polygon(0_0,100%_0,87%_100%,0_100%)]" />
        <div className="relative h-full bg-[#052E16] text-white lg:[clip-path:polygon(0_0,97%_0,84%_100%,0_100%)]">
          <div className="relative h-36 overflow-hidden sm:h-56 lg:h-[46%] lg:min-h-72">
            <div className="pilier-drift absolute inset-0" data-on="1">
              <Image src="/images/recheche.webp" alt={t("photo")} fill priority sizes="(max-width: 1023px) 100vw, 42vw" className="object-cover object-[60%_30%]" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#052E16] via-transparent to-transparent" />
          </div>
          <div className="px-6 pb-8 pt-4 sm:px-12 lg:pb-14 lg:pr-[24%]">
            <p className="max-w-prose text-base leading-relaxed text-white/90 lg:text-lg">{t("intro")}</p>
            <ol className="mt-8 hidden space-y-5 lg:block">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-5 border-t border-white/25 pt-4">
                  <span aria-hidden className="font-serif text-2xl leading-none text-[#86EFAC]">{i + 1}</span>
                  <span>
                    <strong className="block font-semibold">{s.title}</strong>
                    <span className="mt-1 block text-[15px] leading-relaxed text-white/85">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </aside>
      <section className="flex flex-1 items-center justify-center px-6 pb-16 pt-6 sm:px-12 lg:py-14 lg:pl-4 lg:pr-16">
        <RequestAccessForm />
      </section>
    </main>
  );
}
