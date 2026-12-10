import { createClient } from '@supabase/supabase-js'

// These come from .env.local (see .env.example and docs/01-project-setup.md).
// The publishable/anon key is safe in the browser ONLY because every table
// has row-level security. Never put the service-role key here.
const url = import.meta.env.VITE_SUPABASE_URL
// Supabase's "Connect" snippet has used different names over time; accept any of them.
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY

export const isConfigured = Boolean(url && key)

// "Remember me" on the sign-in page. Ticked (the default): the session is kept in
// localStorage and survives closing the browser. Unticked: it goes in
// sessionStorage and ends when the tab is closed.
const REMEMBER_KEY = 'farmhaul-remember-me'

export function setRememberMe(on) {
  try { localStorage.setItem(REMEMBER_KEY, on ? '1' : '0') } catch { /* storage blocked */ }
}

const sessionStore = {
  getItem: (k) => localStorage.getItem(k) ?? sessionStorage.getItem(k),
  setItem: (k, v) => {
    const remember = localStorage.getItem(REMEMBER_KEY) !== '0'
    ;(remember ? localStorage : sessionStorage).setItem(k, v)
    ;(remember ? sessionStorage : localStorage).removeItem(k)
  },
  removeItem: (k) => {
    localStorage.removeItem(k)
    sessionStorage.removeItem(k)
  },
}

export const supabase = isConfigured
  ? createClient(url, key, { auth: { storage: typeof window === 'undefined' ? undefined : sessionStore } })
  : null
