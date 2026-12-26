"use client";

import { SessionProvider } from "next-auth/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "./ThemeProvider";
import { LazyMotion, MotionConfig, domMax } from "framer-motion";

export default function Providers({ 
  children, 
  locale, 
  messages 
}: { 
  children: React.ReactNode; 
  locale: string; 
  messages: any; 
}) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <NextIntlClientProvider locale={locale} messages={messages} timeZone="Africa/Lubumbashi">
          <LazyMotion features={domMax}>
            <MotionConfig reducedMotion="user">{children}</MotionConfig>
          </LazyMotion>
        </NextIntlClientProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
