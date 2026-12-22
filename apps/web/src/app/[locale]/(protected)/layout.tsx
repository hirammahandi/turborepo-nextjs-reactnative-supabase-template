import { getLocale } from "next-intl/server";
import type { FC, PropsWithChildren } from "react";
import { redirect } from "@/i18n/navigation";
import { getRequestUser } from "@/lib/supabase/server.utils";
import { ClientRoutes } from "@/shared/routes";

type ProtectedLayoutProps = PropsWithChildren;

const ProtectedLayout: FC<ProtectedLayoutProps> = async ({ children }) => {
  const user = await getRequestUser();
  if (!user) return redirect({ href: ClientRoutes.Login, locale: await getLocale() });
  return children;
};

export default ProtectedLayout;
