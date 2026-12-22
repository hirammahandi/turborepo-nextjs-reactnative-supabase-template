import type { z } from "zod";
import type { authSchema } from "../schemas/auth.schema";

export type AuthMode = "login" | "register";

export const AuthErrorKey = {
  EmailNotConfirmed: "emailNotConfirmed",
  LoginFailed: "loginFailed",
  RegisterFailed: "registerFailed",
  Connection: "connectionError",
  SignOut: "signOutError",
} as const;

export type AuthErrorKey = (typeof AuthErrorKey)[keyof typeof AuthErrorKey];

export type AuthFormValues = z.infer<typeof authSchema>;
