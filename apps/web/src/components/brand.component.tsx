import { useTranslations } from "next-intl";
import type { FC } from "react";

export const Brand: FC = () => {
  const t = useTranslations("global");
  return (
    <span className="inline-flex items-center gap-2 font-serif text-4xl font-bold leading-none tracking-[-0.06em]">
      <svg className="size-10 fill-primary" viewBox="0 0 44 44" aria-hidden="true">
        <path d="M1 21c3-6 7-6 11-2l4 6C24 14 33 6 43 3 34 10 24 26 19 37c-2 4-6 3-7 0C9 30 6 24 1 21Z" />
      </svg>
      {t("brand")}
    </span>
  );
};
