"use client";

import { useAuthForm } from "@repo/core/auth";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { getBrowserClient } from "@/lib/supabase/browser.utils";
import { ClientRoutes } from "@/shared/routes";

export const useAuthScreen = (mode: Parameters<typeof useAuthForm>[1]) => {
  const router = useRouter();
  const [client] = useState(getBrowserClient);
  const [showPassword, setShowPassword] = useState(false);
  const [isNavigating, setNavigating] = useState(false);

  const handleAuthenticated = () => {
    setNavigating(true);
    router.replace(ClientRoutes.Tasks);
  };
  const { states, actions } = useAuthForm(client, mode, handleAuthenticated);
  const handleTogglePassword = () => setShowPassword((visible) => !visible);

  return {
    states: { ...states, isPending: states.isPending || isNavigating, showPassword },
    actions: { ...actions, handleTogglePassword },
  };
};
