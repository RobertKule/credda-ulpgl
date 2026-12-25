"use client";

import Image from "next/image";
import { Link, usePathname } from "./../../navigation";
import { useLocale, useTranslations } from "next-intl";
import { Menu, X, Sun, Moon, ChevronDown, LayoutDashboard, UserCircle, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "./ThemeProvider";
import AnnouncementBell from "./AnnouncementBell";
import { FLAGS } from "./FlagIcons";

interface Announcement {
  id: string;
  content: string;
  title?: string | null;
  level: "INFO" | "WARNING" | "URGENT";
}

export default function Navbar({ announcements = [] }: { announcements?: Announcement[] }) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Navigation");
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  // En haut de l'accueil, la barre se pose sur la photo du hero : fond transparent, texte blanc.
  const overlay = pathname === "/" && !isScrolled;

  useEffect(() => {
    // Deux seuils distincts : la barre se compacte a 80 px et ne se deploie
    // qu'en dessous de 40 px. Sans cette hysteresis, un defilement autour de
    // 80 px faisait basculer la mise en page d'avant en arriere.
    let raf = 0;
    let last = window.scrollY;
    const handleScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setIsScrolled((prev) => (prev ? y > 40 : y > 80));
        // La barre s'efface quand on descend, pour laisser la page respirer,
        // et revient des qu'on remonte.
        if (Math.abs(y - last) > 6) {
          setIsHidden(y > last && y > 400);
          last = y;
        }
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Fermeture des menus a la touche Echap.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsMoreOpen(false);
      setIsLangOpen(false);
      setIsProfileOpen(false);
      setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Le defilement de l'arriere-plan etait toujours actif derriere le menu
  // mobile en plein ecran.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);

  // Primary Links
  // L'option fallback n'existe pas dans next-intl : le second argument de t()
  // sert aux valeurs d'interpolation. Ces replis ne produisaient rien.
  const primaryLinks = [
    { href: "/", label: t("home") },
    { href: "/about", label: t("about") },
    { href: "/publications", label: t("publications") },
    { href: "/contact", label: t("contact") },
  ];

  // Contact a quitte ce menu : une institution qui cherche des partenariats
  // ne gagne rien a le masquer sous un libelle generique.
  const secondaryLinks = [
    { href: "/media-center", label: t("mediaCenter") },
    { href: "/clinique", label: t("clinic") },
    { href: "/announcements", label: t("announcements") },
    { href: "/team", label: t("team") },
  ];

  const languages = [
    { code: "fr", label: "Français" },
    { code: "en", label: "English" },
    { code: "sw", label: "Kiswahili" },
  ];

  const currentLang = languages.find(l => l.code === locale) || languages[0];

  return (
    <>
      <header
        onFocusCapture={() => setIsHidden(false)}
        className={`fixed inset-x-0 top-0 z-[100] border-b transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
          overlay ? "border-transparent" : "border-foreground/10 bg-background"
        } ${isHidden && !isMoreOpen && !isLangOpen && !isProfileOpen ? "-translate-y-full" : ""}`}
      >
        <div
          className={`flex items-center justify-between gap-8 px-6 transition-[padding] duration-500 lg:px-12 ${isScrolled ? "py-3" : "py-5 lg:py-7"}`}
        >
          {/* LOGO */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className={`relative transition-all duration-500 ${isScrolled ? "w-8 h-8" : "w-8 h-8 lg:w-10 lg:h-10"}`}>
              <Image
                src="/logocredda.png"
                alt="CREDDA Logo"
                fill
                sizes="40px"
                className={`object-contain transition-all duration-500 ${overlay ? "brightness-0 invert" : ""}`}
                priority
              />
            </div>
            <span className={`font-serif font-semibold tracking-[-0.03em] ${overlay ? "text-white" : "text-foreground"} transition-all duration-500 ${isScrolled ? "text-xl lg:text-2xl" : "text-xl lg:text-3xl"}`}>
              CREDDA
            </span>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
            {primaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`group relative py-1 text-[15px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                    overlay ? "text-white" : "text-foreground"
                }`}
              >
                {link.label}
                <span className={`absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${pathname === link.href ? "" : "origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100"}`} />
              </Link>
            ))}

            {/* "Plus" Dropdown */}
            <div 
                className="relative"
                onMouseEnter={() => setIsMoreOpen(true)}
                onMouseLeave={() => setIsMoreOpen(false)}
            >
                <button
                    type="button"
                    onClick={() => setIsMoreOpen((o) => !o)}
                    aria-expanded={isMoreOpen}
                    aria-haspopup="menu"
                    className={`flex items-center gap-1.5 py-1 text-[15px] font-medium ${overlay ? "text-white" : "text-foreground"} focus:outline-none focus-visible:ring-2 focus-visible:ring-current`}
                >
                    {t("more")} <ChevronDown size={14} className={`transition-transform duration-300 ${isMoreOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                    {isMoreOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 1 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 1 }}
                            transition={{ duration: 0.2 }}
                            className="absolute -left-5 top-full w-60 pt-4"
                        >
                            <div role="menu" className="flex flex-col border border-foreground/10 bg-background py-2 shadow-lg shadow-black/5">
                                {secondaryLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="px-5 py-2.5 text-[15px] text-foreground decoration-1 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
          </nav>

          {/* ACTIONS */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Lang Dropdown */}
            <div 
                className="relative"
                onMouseEnter={() => setIsLangOpen(true)}
                onMouseLeave={() => setIsLangOpen(false)}
            >
                <button
                    type="button"
                    onClick={() => setIsLangOpen((o) => !o)}
                    aria-expanded={isLangOpen}
                    aria-haspopup="menu"
                    aria-label={t("changeLanguage")}
                    className={`flex h-9 items-center gap-1.5 text-[15px] font-medium uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-current ${overlay ? "text-white" : "text-foreground"}`}
                >
                    <span>{currentLang.code}</span>
                    <ChevronDown size={14} className={`transition-transform duration-300 ${isLangOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                    {isLangOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 1 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 1 }}
                            transition={{ duration: 0.2 }}
                            className="absolute right-0 top-full w-48 pt-4"
                        >
                            <div role="menu" className="flex flex-col border border-foreground/10 bg-background py-2 shadow-lg shadow-black/5">
                                {languages.map((l) => (
                                    <Link
                                        key={l.code}
                                        href={pathname}
                                        locale={l.code}
                                        className={`flex items-center gap-3 px-5 py-2.5 text-[15px] text-foreground decoration-1 underline-offset-4 hover:underline ${
                                            locale === l.code ? "font-semibold" : ""
                                        }`}
                                    >
                                        {(() => { const Flag = FLAGS[l.code]; return Flag ? <Flag className="w-5" title={l.label} /> : null; })()}
                                        <span>{l.label}</span>
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Announcement Bell */}
            <div className={`contents [&>button]:h-9 [&>button]:w-9 [&>button]:border-transparent [&>button]:bg-transparent ${overlay ? "[&>button]:text-white" : "[&>button]:text-foreground"}`}>
              <AnnouncementBell announcements={announcements} />
            </div>

            <button
                onClick={toggleTheme}
                aria-label={t("changeTheme")}
                className={`flex h-9 w-9 items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-current ${overlay ? "text-white" : "text-foreground"}`}
            >
                {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Auth Action */}
            <div className="flex items-center gap-2 relative">
              {session ? (
                <>
                  <button 
                    type="button"
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    aria-expanded={isProfileOpen}
                    aria-haspopup="menu"
                    className={`flex items-center gap-2 transition-all duration-300 rounded-full border border-border/20 p-1 pr-3 ${isScrolled ? "bg-muted/40" : "bg-white/5"} hover:bg-muted/60`}
                  >
                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white font-bold overflow-hidden text-xs">
                      {session.user?.image ? (
                        <img src={session.user.image} alt="" width={28} height={28} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      ) : (
                        session.user?.name?.[0] || "U"
                      )}
                    </div>
                    {!isScrolled && (
                      <div className="text-left hidden xl:block">
                        <div className={`text-[11px] font-bold leading-tight truncate max-w-[100px] ${overlay ? "text-white" : "text-foreground"}`}>{session.user?.name || t("user")}</div>
                        <div className={`text-[9px] uppercase font-black ${overlay ? "text-white/80" : "text-muted-foreground"}`}>{session.user?.role || "USER"}</div>
                      </div>
                    )}
                    <ChevronDown size={14} className={`text-muted-foreground transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 1 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 1 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full right-0 mt-3 w-56 bg-popover/95 backdrop-blur-3xl border border-border/50 rounded-md shadow-2xl p-2 z-50 flex flex-col gap-1"
                      >
                        <Link 
                          href="/admin" 
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                        >
                          <LayoutDashboard size={16} /> {t("dashboard")}
                        </Link>
                        <Link 
                          href="/admin/profile" 
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors"
                        >
                          <UserCircle size={16} /> {t("myProfile")}
                        </Link>
                        <div className="h-px w-full bg-border/20 my-1" />
                        <button 
                          onClick={() => { setIsProfileOpen(false); signOut({ callbackUrl: `/${locale}/login` }); }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] font-semibold text-red-600 hover:bg-red-500/10 transition-colors w-full text-left"
                        >
                          <LogOut size={16} /> {t("logout")}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Link
                  href="/login"
                  className={`ml-2 rounded-md px-5 py-2.5 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary ${
                    overlay ? "bg-white text-[#0E3B22] hover:bg-[#DCFCE7]" : "bg-primary text-primary-foreground hover:bg-primary/90"
                  }`}
                >
                  {t("login")}
                </Link>
              )}
            </div>
          </div>

          {/* MOBILE TOGGLE */}
          <button
            onClick={() => setIsOpen(true)}
            aria-label={t("openMenu")}
            className={`-mr-2.5 flex h-11 w-11 items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-current lg:hidden ${overlay ? "text-white" : "text-foreground"}`}
          >
            <Menu size={26} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      {/* MENU TELEPHONE : plein ecran, dans le vert du site */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[200] flex flex-col overflow-y-auto bg-[#0E3B22] px-6 pb-8 text-white dark:bg-[#07150C] lg:hidden"
          >
            <div className="flex items-center justify-between py-4">
              <span className="font-serif text-xl font-semibold tracking-[-0.03em]">CREDDA</span>
              <button
                autoFocus
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t("closeMenu")}
                className="-mr-2.5 flex h-11 w-11 items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X size={28} strokeWidth={1.75} />
              </button>
            </div>

            <nav className="flex flex-1 flex-col justify-center py-6">
              {primaryLinks.map((link, i) => (
                <span key={link.href} className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="block"
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className={`block py-1.5 font-serif text-[2.6rem] font-semibold leading-[1.1] tracking-[-0.025em] decoration-1 underline-offset-8 ${pathname === link.href ? "underline" : ""}`}
                    >
                      {link.label}
                    </Link>
                  </motion.span>
                </span>
              ))}
              <div className="mt-8 grid grid-cols-2 gap-x-6">
                {secondaryLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className="py-2.5 text-base text-white/90 aria-[current=page]:underline aria-[current=page]:underline-offset-4"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </nav>

            <div className="flex items-center justify-between border-t border-white/20 py-3">
              <div className="flex gap-1">
                {languages.map((l) => (
                  <Link
                    key={l.code}
                    href={pathname}
                    locale={l.code}
                    aria-label={l.label}
                    className={`flex h-11 min-w-11 items-center text-base uppercase underline-offset-4 ${locale === l.code ? "font-semibold underline" : "text-white/80"}`}
                  >
                    {l.code}
                  </Link>
                ))}
              </div>
              <button type="button" onClick={toggleTheme} className="flex h-11 items-center gap-2 text-base">
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                {theme === "dark" ? t("lightMode") : t("darkMode")}
              </button>
            </div>
            <Link
              href={session ? "/admin" : "/login"}
              onClick={() => setIsOpen(false)}
              className="mt-2 flex h-14 shrink-0 items-center justify-center rounded-md bg-white text-base font-semibold text-[#0E3B22]"
            >
              {session ? t("dashboard") : t("institutionalLogin")}
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
