import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import type { FC, PropsWithChildren } from "react";
import { routing } from "@/i18n/routing";
import messages from "@/messages/es.json";
import "../globals.css";

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));
export const metadata: Metadata = { title: messages.global.title };

type LocaleLayoutProps = PropsWithChildren;

const LocaleLayout: FC<LocaleLayoutProps> = ({ children }) => (
  <html lang={routing.defaultLocale}>
    <body className="min-h-dvh bg-paper text-ink antialiased">
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
