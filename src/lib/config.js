// Build-time switches. Each git branch sets VITE_VARIANT; main shows the variant switcher.
export const DEFAULT_VARIANT = import.meta.env.VITE_VARIANT || 'atelier'
export const SHOW_SWITCHER = (import.meta.env.VITE_SHOW_SWITCHER ?? 'true') !== 'false'
export const VARIANTS = [
  { id: 'atelier', name: 'Atelier', note: 'Editorial luxe, campaign-led' },
  { id: 'runway', name: 'Runway', note: 'Bold type, live runway' },
  { id: 'bazaar', name: 'Bazaar', note: 'Warm, social, deal-driven' },
]

// Phase 2: when these exist the app talks to Supabase; otherwise it runs in demo mode.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
export const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const DEMO = !SUPABASE_URL

// Hosted previews block remote tiles, cameras and outside APIs.
export const SANDBOXED = (() => {
  try { return window.self !== window.top } catch { return true }
})()

export { BRAND } from './brand'

export const asset = (p) => `./${p.replace(/^\.?\//, '')}`
