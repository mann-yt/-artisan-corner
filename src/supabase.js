import { createClient } from "@supabase/supabase-js";

// The publishable key is intended for browser use; database access is protected by RLS.
// Set these Vite variables in .env locally and in the Vercel project settings.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://yxjaxwknhibbnsmszfdr.supabase.co";
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_59iUMpj_WwDlVi9Uk9OhiA_D3fOGohS";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
