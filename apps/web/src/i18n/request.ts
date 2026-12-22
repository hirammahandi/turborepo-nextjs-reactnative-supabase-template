import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import messages from "@/messages/es.json";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const language = locale ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, language)) notFound();

  return { locale: language, messages, timeZone: "UTC" };
});
