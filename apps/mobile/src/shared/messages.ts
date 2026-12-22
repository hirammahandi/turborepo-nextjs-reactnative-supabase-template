import { messages } from "./constants/messages.constants";

const authErrors = {
  emailNotConfirmed: messages.auth.emailNotConfirmed,
  loginFailed: messages.auth.loginFailed,
  registerFailed: messages.auth.registerFailed,
  connectionError: messages.auth.connectionError,
  signOutError: messages.auth.signOutError,
} as const;

const taskErrors = {
  unavailable: messages.tasks.unavailable,
  operationFailed: messages.tasks.operationFailed,
} as const;

export const translateAuthError = (key: string | null | undefined) => {
  if (!key) return null;
  return key in authErrors
    ? authErrors[key as keyof typeof authErrors]
    : messages.auth.connectionError;
};

export const translateTaskError = (key: string | null | undefined) => {
  if (!key) return null;
  return key in taskErrors
    ? taskErrors[key as keyof typeof taskErrors]
    : messages.tasks.operationFailed;
};
