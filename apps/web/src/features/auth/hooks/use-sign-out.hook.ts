"use client";

import { signOut } from "@repo/core/auth";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { getBrowserClient } from "@/lib/supabase/browser.utils";

export const useSignOut = (onSignedOut: () => void) => {
  const t = useTranslations("auth");
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setPending(true);
    setError(null);
    try {
      await signOut(getBrowserClient());
      onSignedOut();
    } catch (cause) {
      setError(
        cause instanceof Error && t.has(cause.message) ? t(cause.message) : t("logoutError"),
      );
      setPending(false);
    }
  };

  return { states: { isPending, error }, actions: { handleSignOut } };
};
