import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/proxy";
import { isSupabaseConfigured } from "@/lib/supabase/supabase.constants";

const intl = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const response = intl(request) ?? NextResponse.next({ request });
  if (!isSupabaseConfigured) return response;
  return updateSession(request, response);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
