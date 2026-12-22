import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";

export const Loading: FC = () => {
  const t = useTranslations("global");
  return (
    <main className="grid min-h-dvh place-items-center">
      <p aria-live="polite" className="flex items-center gap-3 text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
        {t("loading")}
      </p>
    </main>
  );
};
