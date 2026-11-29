import { createClient } from '@supabase/supabase-js'
// The URL and publishable key are designed to be public (security comes from Row Level Security). Never put a secret/service_role key here.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://sxltgpqdjserciohzcmy.supabase.co'
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || 'sb_publishable_ft_huSQzVMjMR667g5Xqdg_dMr549X7'
export const isConfigured = !!url && !!key && !url.startsWith('PASTE')
export const supabase = createClient(isConfigured ? url! : 'https://placeholder.supabase.co', isConfigured ? key! : 'placeholder')
export const money = (cents: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(cents / 100)
