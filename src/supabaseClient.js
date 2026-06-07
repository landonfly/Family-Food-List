import { createClient } from '@supabase/supabase-js'

// Vite exposes env variables that start with VITE_ on import.meta.env.
// These two values come from your .env file.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// One shared client the whole app uses to talk to Supabase.
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
