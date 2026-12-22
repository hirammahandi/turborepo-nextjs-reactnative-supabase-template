"use client";

import type { AuthMode } from "@repo/core/auth";
import { ArrowRight, Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/navigation";
import { ClientRoutes } from "@/shared/routes";
import { useAuthScreen } from "../hooks/use-auth-screen.hook";

type AuthFormProps = { mode: AuthMode };

export const AuthForm: FC<AuthFormProps> = ({ mode }) => {
  const t = useTranslations("auth");
  const errors = useTranslations("global.formErrors");
  const {
    states: { form, error, isPending, needsConfirmation, showPassword },
    actions: { handleSubmit, handleTogglePassword },
  } = useAuthScreen(mode);

  if (needsConfirmation) {
    return (
      <section aria-live="polite" className="space-y-5">
        <Mail className="size-10 text-primary" aria-hidden="true" />
        <h1 className="headline">{t("confirmationTitle")}</h1>
        <p className="leading-relaxed text-muted-foreground">{t("confirmation")}</p>
        <Link className="text-link inline-flex items-center gap-2" href={ClientRoutes.Login}>
          {t("back")} <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <>
      <h1 className="headline">{t.rich(`${mode}.title`, { em: (word) => <em>{word}</em> })}</h1>
      <p className="mt-3 mb-9 text-lg text-muted-foreground">{t(`${mode}.description`)}</p>
      <form method="post" noValidate onSubmit={handleSubmit} aria-busy={isPending}>
        <fieldset disabled={!form.formState.isReady}>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("email")}
                    <span aria-hidden="true" className="text-destructive">
                      *
                    </span>
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t("emailPlaceholder")}
                    readOnly={isPending}
                    aria-invalid={fieldState.invalid}
                    aria-describedby={fieldState.invalid ? "email-error" : undefined}
                    onChange={(event) => {
                      event.currentTarget.value = event.currentTarget.value.replace(/\s/g, "");
                      field.onChange(event);
                    }}
                  />
                  {fieldState.invalid && (
                    <FieldError id="email-error">
                      {fieldState.error?.message ? errors(fieldState.error.message) : null}
                    </FieldError>
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("password")}
                    <span aria-hidden="true" className="text-destructive">
                      *
                    </span>
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      {...field}
                      id={field.name}
                      type={showPassword ? "text" : "password"}
                      required
                      className="pr-14"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      placeholder={t("passwordPlaceholder")}
                      readOnly={isPending}
                      aria-invalid={fieldState.invalid}
                      aria-describedby={fieldState.invalid ? "password-error" : undefined}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-0 right-0 text-muted-foreground"
                      aria-label={t(showPassword ? "hidePassword" : "showPassword")}
                      onClick={handleTogglePassword}
                    >
                      {showPassword ? <EyeOff /> : <Eye />}
                    </Button>
                  </div>
                  {fieldState.invalid && (
                    <FieldError id="password-error">
                      {fieldState.error?.message ? errors(fieldState.error.message) : null}
                    </FieldError>
                  )}
                </Field>
              )}
            />
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {t(error)}
              </p>
            )}
            <Button type="submit" className="mt-3" disabled={isPending}>
              {t(`${mode}.${isPending ? "pending" : "submit"}`)}
              {isPending ? <Loader2 className="animate-spin" /> : <ArrowRight />}
            </Button>
          </FieldGroup>
        </fieldset>
      </form>
      <p className="mt-7 text-center text-muted-foreground">
        {t(`${mode}.question`)}{" "}
        <Link
          className="text-link"
          href={mode === "login" ? ClientRoutes.Register : ClientRoutes.Login}
        >
          {t(`${mode}.link`)}
        </Link>
      </p>
    </>
  );
};
