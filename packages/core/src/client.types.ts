import type { Database } from "@repo/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";

export type AppClient = SupabaseClient<Database>;
export type { Database };
