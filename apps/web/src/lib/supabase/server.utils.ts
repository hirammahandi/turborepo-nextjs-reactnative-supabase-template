import type { Database } from "@repo/core/client.types";
import { type CookieMethodsServer, createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./supabase.constants";

export const getVerifiedUser = async (cookieStore: CookieMethodsServer) => {
  const client = createServerClient<Database>(supabaseUrl, supabaseKey, { cookies: cookieStore });
  const { data, error } = await client.auth.getClaims();
  if (error || !data?.claims.sub) return null;

  return { userId: data.claims.sub, email: data.claims.email ?? "" };
};

export const getRequestUser = async () => {
  if (!isSupabaseConfigured) return null;
  const store = await cookies();
  return getVerifiedUser({ getAll: () => store.getAll() });
};
