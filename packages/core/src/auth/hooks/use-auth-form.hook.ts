import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import type { AppClient } from "../../client.types";
import { authSchema } from "../schemas/auth.schema";
import { authenticate } from "../services/auth.service";
import {
  type AuthErrorKey,
  AuthErrorKey as AuthErrors,
  type AuthFormValues,
  type AuthMode,
} from "../types/auth.types";

export { signOut } from "../services/auth.service";
export type { AuthErrorKey, AuthMode } from "../types/auth.types";

export const useAuthForm = (client: AppClient, mode: AuthMode, onAuthenticated: () => void) => {
  const form = useForm<AuthFormValues>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(authSchema),
  });
  const [error, setError] = useState<AuthErrorKey | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const handleAuthenticate: SubmitHandler<AuthFormValues> = async (values) => {
    setError(null);
    setNeedsConfirmation(false);
    try {
      const result = await authenticate(client, mode, values);
      setError(result.error);
      setNeedsConfirmation(result.needsConfirmation);
      if (!result.error && !result.needsConfirmation) onAuthenticated();
    } catch {
      setError(AuthErrors.Connection);
    }
  };

  return {
    states: { form, isPending: form.formState.isSubmitting, error, needsConfirmation },
    actions: { handleSubmit: form.handleSubmit(handleAuthenticate) },
  };
};
