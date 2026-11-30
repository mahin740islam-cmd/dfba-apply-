import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const validUrl = (u) => { try { return new URL(u).protocol.startsWith('http') } catch { return false } }

export const isConfigured = Boolean(url && anonKey && validUrl(url))
export const supabase = isConfigured ? createClient(url, anonKey, { auth: { persistSession: false } }) : null
