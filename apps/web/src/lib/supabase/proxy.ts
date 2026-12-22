import type { Database } from "@repo/core/client.types";
import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { supabaseKey, supabaseUrl } from "./supabase.constants";

export const updateSession = async (request: NextRequest, response: NextResponse) => {
  const supabase = createServerClient<Database>(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  // Keep this call immediately after creating the client so SSR cookies stay in sync.
  await supabase.auth.getClaims();
  return response;
};
