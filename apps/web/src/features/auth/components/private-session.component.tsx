"use client";

import { useTranslations } from "next-intl";
import type { FC, PropsWithChildren } from "react";
import { Brand } from "@/components/brand.component";
import { QueryClientProvider } from "@/lib/query/hooks";
import { usePrivateSession } from "../hooks/use-private-session.hook";
import { SignOutButton } from "./sign-out-button.component";

type PrivateSessionProps = PropsWithChildren & { userId: string; email: string };

export const PrivateSession: FC<PrivateSessionProps> = ({ userId, email, children }) => {
  const t = useTranslations("auth");
  const {
    states: { queryClient, expired },
    actions: { handleSessionEnded },
  } = usePrivateSession(userId);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-10">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-rule py-5 sm:py-7">
        <Brand />
        <div className="flex items-center gap-4">
          {!expired && (
            <span className="hidden max-w-56 truncate text-sm text-muted-foreground sm:block">
              {email}
            </span>
          )}
          <SignOutButton onSignedOut={handleSessionEnded} />
        </div>
      </header>
      {expired ? (
        <main className="py-20 text-center">
          <p role="alert">{t("expired")}</p>
        </main>
      ) : (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      )}
    </div>
  );
};
