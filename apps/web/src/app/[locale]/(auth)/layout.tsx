import { getLocale } from "next-intl/server";
import type { FC, PropsWithChildren } from "react";
import { redirect } from "@/i18n/navigation";
import { getRequestUser } from "@/lib/supabase/server.utils";
import { ClientRoutes } from "@/shared/routes";

type AuthLayoutProps = PropsWithChildren;

const AuthLayout: FC<AuthLayoutProps> = async ({ children }) => {
  const user = await getRequestUser();
  if (user) return redirect({ href: ClientRoutes.Tasks, locale: await getLocale() });
  return children;
};

export default AuthLayout;
