"use client";

import type { Database } from "@repo/core/client.types";
import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./supabase.constants";

export const getBrowserClient = () => createBrowserClient<Database>(supabaseUrl, supabaseKey);
