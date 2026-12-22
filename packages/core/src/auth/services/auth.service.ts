import type { AppClient } from "../../client.types";
import { AuthErrorKey, type AuthFormValues, type AuthMode } from "../types/auth.types";

export const authenticate = async (client: AppClient, mode: AuthMode, values: AuthFormValues) => {
  const { data, error } =
    mode === "register"
      ? await client.auth.signUp(values)
      : await client.auth.signInWithPassword(values);

  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? AuthErrorKey.EmailNotConfirmed
        : mode === "login"
          ? AuthErrorKey.LoginFailed
          : AuthErrorKey.RegisterFailed;
    return { error: message, needsConfirmation: false };
  }
  return { error: null, needsConfirmation: !data.session };
};

export const signOut = async (client: AppClient) => {
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) throw new Error(AuthErrorKey.SignOut);
};
