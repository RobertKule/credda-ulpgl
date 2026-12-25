import { getMessages } from "next-intl/server";
import { Lora, Inter } from 'next/font/google'
import Providers from "@/components/shared/Providers";
import MainLayoutWrapper from "@/components/shared/MainLayoutWrapper";
import { sql } from "@/lib/db";
import "../globals.css";
import type { Metadata } from "next";
import { getSiteUrl, FALLBACK_OG_IMAGE } from "@/lib/site-url";

/**
 * Metadonnees par defaut du site.
 *
 * `metadataBase` manquait completement : sans elle, toute image Open Graph
 * declaree par un chemin relatif reste relative dans le HTML, et aucun robot
 * social ne peut la resoudre. Les pages qui definissent leurs propres
 * metadonnees, comme le detail d'une publication, surchargent ces valeurs.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: "CREDDA-ULPGL",
      template: "%s | CREDDA-ULPGL",
    },
    openGraph: {
      siteName: "CREDDA-ULPGL",
      type: "website",
      locale,
      images: [{ url: FALLBACK_OG_IMAGE, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      images: [FALLBACK_OG_IMAGE],
    },
  };
}

const lora = Lora({
  subsets: ['latin'],
  // Police variable : toutes les graisses (100 a 900) sont disponibles, sans repli sur la plus proche.
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
  preload: true,
})

const inter = Inter({
  subsets: ['latin'],
  // Police variable : evite que font-bold (700) et font-black (900) retombent sur 600.
  variable: '--font-inter',
  display: 'swap',
  preload: true,
})

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const messages = await getMessages({ locale });

  // Fetch active announcements with title and level for the current locale
  const announcementsRaw = (await sql`
    SELECT a.id, a.priority, t.title, t.content
    FROM "announcements" a
    JOIN "AnnouncementTranslation" t ON t."announcementId" = a.id
    WHERE a."isActive" = true AND a.status = 'ACTIVE' AND t.language = ${locale}
      AND (a."expiresAt" IS NULL OR a."expiresAt" > NOW())
    ORDER BY a."createdAt" DESC
  `.catch(() => [])) as { id: string; priority: string; title: string | null; content: string }[];

  const announcements = announcementsRaw.map(a => ({
    id: a.id,
    level: (a.priority === "CRITICAL" ? "URGENT" : a.priority === "WARNING" ? "WARNING" : "INFO") as "INFO" | "WARNING" | "URGENT",
    title: a.title,
    content: a.content,
  }));

  return (
    <html lang={locale} suppressHydrationWarning className={`${lora.variable} ${inter.variable} scroll-smooth overflow-x-clip`}>
      <head>
        <script
          id="theme-script"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              try {
                let theme = localStorage.getItem('credda-theme');
                if (!theme) {
                  theme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
                }
                document.documentElement.classList.add(theme);
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="font-sans antialiased text-foreground bg-background relative overflow-x-clip">
        <Providers locale={locale} messages={messages}>
          <MainLayoutWrapper announcements={announcements}>
            {children}
          </MainLayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}