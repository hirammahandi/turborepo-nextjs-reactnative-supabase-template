import type { FC } from "react";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ClientRoutes } from "@/shared/routes";

const HomePage: FC = () => redirect({ href: ClientRoutes.Tasks, locale: routing.defaultLocale });

export default HomePage;
