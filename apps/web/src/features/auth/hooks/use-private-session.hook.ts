"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { createQueryClient } from "@/lib/query/hooks";
import { getBrowserClient } from "@/lib/supabase/browser.utils";
import { ClientRoutes } from "@/shared/routes";

export const usePrivateSession = (userId: string) => {
  const router = useRouter();
  const leaving = useRef(false);
  const [expired, setExpired] = useState(false);
  const [queryClient] = useState(() =>
    createQueryClient(() => {
      queryClient.clear();
      setExpired(true);
    }),
  );

  const handleSessionEnded = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    queryClient.clear();
    setExpired(true);
    router.replace(ClientRoutes.Login);
  }, [queryClient, router]);

  useEffect(
    function watchSessionEffect() {
      const { data } = getBrowserClient().auth.onAuthStateChange((_event, session) => {
        // This also covers sign-out or account changes in another tab.
        if (session?.user.id !== userId) handleSessionEnded();
      });
      return () => data.subscription.unsubscribe();
    },
    [userId, handleSessionEnded],
  );

  return { states: { queryClient, expired }, actions: { handleSessionEnded } };
};
