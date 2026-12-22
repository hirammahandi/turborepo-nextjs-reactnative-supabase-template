import { signOut } from "@repo/core/auth";
import type { User } from "@supabase/supabase-js";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { supabase } from "@/lib/supabase/client.adapter";
import { messages } from "@/shared/constants/messages.constants";
import { translateAuthError } from "@/shared/messages";

export const useSession = () => {
  // Undefined lasts until Supabase emits the initial session from local storage.
  const [user, setUser] = useState<User | null>();
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const activeUserId = useRef<string | undefined>(undefined);

  useEffect(function hideSplashEffect() {
    void SplashScreen.hideAsync();
  }, []);

  useEffect(function observeSessionEffect() {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      activeUserId.current = session?.user.id;
      setUser(session?.user ?? null);
      setError(null);
    });

    const handleAppStateChange = (state: typeof AppState.currentState) => {
      if (state === "active") {
        void supabase.auth.startAutoRefresh();
      } else {
        void supabase.auth.stopAutoRefresh();
      }
    };
    const listener = AppState.addEventListener("change", handleAppStateChange);
    handleAppStateChange(AppState.currentState);

    return () => {
      subscription.unsubscribe();
      listener.remove();
      void supabase.auth.stopAutoRefresh();
    };
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setError(null);
    try {
      await signOut(supabase);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? (translateAuthError(cause.message) ?? messages.auth.signOutError)
          : messages.auth.signOutError,
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleUnauthorized = () => {
    // An earlier account's in-flight mutation can settle after the account changes.
    if (!user || activeUserId.current !== user.id) return;
    activeUserId.current = undefined;
    setUser(null);
    void handleSignOut();
  };

  return {
    states: { user, isSigningOut, error },
    actions: { handleSignOut, handleUnauthorized },
  };
};
