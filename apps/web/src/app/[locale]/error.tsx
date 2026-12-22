"use client";

import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Brand } from "@/components/brand.component";
import { Button } from "@/components/ui/button";

type RouteErrorProps = { retry: () => void };

const RouteError: FC<RouteErrorProps> = ({ retry }) => {
  const t = useTranslations("global");
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <Brand />
      <p role="alert">{t("unexpectedError")}</p>
      <Button type="button" onClick={retry}>
        {t("retry")}
      </Button>
    </main>
  );
};

export default RouteError;
