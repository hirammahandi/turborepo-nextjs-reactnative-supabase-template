import type { AuthMode } from "@repo/core/auth";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Brand } from "@/components/brand.component";
import { isSupabaseConfigured } from "@/lib/supabase/supabase.constants";
import { AuthForm } from "./auth-form.component";
import { Notebook } from "./notebook.component";

type AuthScreenProps = { mode: AuthMode };

export const AuthScreen: FC<AuthScreenProps> = ({ mode }) => {
  const t = useTranslations("global");
  return (
    <main className="mx-auto grid min-h-dvh max-w-6xl items-center gap-8 px-6 py-10 sm:px-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div className="mx-auto w-full max-w-[25rem]">
        <header className="mb-12 sm:mb-16">
          <Brand />
        </header>
        {isSupabaseConfigured ? (
          <AuthForm key={mode} mode={mode} />
        ) : (
          <p role="alert">{t("unavailable")}</p>
        )}
      </div>
      <div className="hidden lg:block">
        <Notebook />
      </div>
    </main>
  );
};
