import { createClient } from "@supabase/supabase-js";

// Hardcoding the correct API URL directly here
const supabaseUrl = "https://zrecuugwvtautxtphxkr.supabase.co";

// TODO: Paste your actual long service/anon key string between these quotes:
const supabaseKey = "sb_publishable_ENcQV234_sId7xtltSeLzw_zlVNyrbl"; 

export const supabase = createClient(supabaseUrl, supabaseKey);