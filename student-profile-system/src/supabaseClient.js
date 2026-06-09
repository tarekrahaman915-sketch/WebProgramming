import { createClient } from "@supabase/supabase-js";

// Your Supabase Project URL and Public Anon Key
const supabaseUrl = "https://zrecuugwvtautxphxkr.supabase.co"; 
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpyZWN1dWd3dnRhdXR4dHBoeGtyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2NjkyNjIsImV4cCI6MjA5NTI0NTI2Mn0.zU1wfdhEmxSY3x5KUuX9IbAx3y3ZTi4ty3KJANDPQjg";

export const supabase = createClient(supabaseUrl, supabaseKey);