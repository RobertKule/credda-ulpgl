"use client";

import { usePathname as useNextPathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Navbar from "./Navbar";
import Footer from "./Footer";
import dynamic from "next/dynamic";
import FooterTickerBar from "./FooterTickerBar";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import GlobalLoader from "./GlobalLoader";

interface Announcement {
  id: string;
  content: string;
  title?: string | null;
  level: "INFO" | "WARNING" | "URGENT";
}

export default function MainLayoutWrapper({
  children,
  announcements = [],
}: {
  children: React.ReactNode;
  announcements?: Announcement[];
}) {
  const t = useTranslations("Navigation");
  const pathname = useNextPathname();
  const isAdmin = pathname?.includes("/admin") || pathname?.split('/').includes("admin");
  const isHome = pathname === '/' || /^\/[a-z]{2}$/.test(pathname || '');
  const isAuthPage = !!(pathname?.includes("/login") || pathname?.includes("/request-access"));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <AnimatePresence>
        {!mounted && <GlobalLoader />}
      </AnimatePresence>
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[300] focus:bg-primary focus:text-white focus:px-5 focus:py-3 focus:rounded-md focus:font-bold focus:shadow-2xl"
      >
        {t("skipToContent")}
      </a>
      <Navbar announcements={announcements} />
      <div id="contenu-principal" className="relative z-10 m-0 p-0 mt-20 min-h-screen bg-transparent text-foreground transition-all duration-500 overflow-x-hidden">
        {children}
      </div>
      <FooterTickerBar announcements={announcements} />
      <Footer />
    </>
  );
}
