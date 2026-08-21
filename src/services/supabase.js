/**
 * supabase.js
 * Supabase client initialization.
 * Logs a warning to the console if credentials appear missing,
 * but does not throw — errors will surface when actual DB calls fail.
 */
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  console.warn(
    '[Supabase] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing in your .env file.\n' +
    'Add them and restart the dev server. Find them in: Supabase Dashboard → Project Settings → API'
  )
}

export const supabase = createClient(url || '', anonKey || '')
