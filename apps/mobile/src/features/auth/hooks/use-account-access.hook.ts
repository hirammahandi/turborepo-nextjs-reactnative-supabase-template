import { useAuthForm } from "@repo/core/auth";
import { useRouter } from "expo-router";
import { Keyboard } from "react-native";
import { supabase } from "@/lib/supabase/client.adapter";
import { ClientRoutes } from "@/shared/routes";
import { useSessionContext } from "./use-session-context.hook";

export const useAccountAccess = (mode: Parameters<typeof useAuthForm>[1]) => {
  const router = useRouter();
  const session = useSessionContext();
  const { states, actions } = useAuthForm(supabase, mode, Keyboard.dismiss);

  const handleSwitchMode = () => {
    Keyboard.dismiss();
    router.replace(mode === "login" ? ClientRoutes.Register : ClientRoutes.Login);
  };
  const handleBackToLogin = () => router.replace(ClientRoutes.Login);
  const handleFocusPassword = () => states.form.setFocus("password");
  const handleSubmit = () => {
    if (!states.isPending && !session.states.isSigningOut) void actions.handleSubmit();
  };

  return {
    states: {
      ...states,
      isPending: states.isPending || session.states.isSigningOut,
      error: states.error ?? session.states.error,
    },
    actions: { handleSwitchMode, handleBackToLogin, handleFocusPassword, handleSubmit },
  };
};
