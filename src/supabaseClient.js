import { createClient } from '@supabase/supabase-js'
import { getDeviceToken } from './deviceToken'

// Vite exposes env variables that start with VITE_ on import.meta.env.
// These two values come from your .env file.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// One shared client the whole app uses to talk to Supabase.
//
// Every request carries this device's secret token in a header. The database
// rules (supabase/schema.sql) use it to decide who may delete or edit an item.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    headers: { 'x-device-token': getDeviceToken() },
  },
})
