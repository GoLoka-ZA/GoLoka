import { Link } from 'react-router-dom'
import { money } from './supabase'
export type Tour = { id: string; title: string; price_cents: number; currency: string; duration_minutes: number; max_guests: number;
  description: string; includes: string[]; excludes: string[]; languages: string[]; destinations?: { name: string; slug: string } | null; guide_id: string; tour_photos?: { url: string; sort_order: number }[] }
const hues = ['#1F8A78', '#12263F', '#B8561F', '#6B4E9B', '#2F6DA3']
export const art = (s: string) => `linear-gradient(135deg, ${hues[s.length % hues.length]}, #F2A93B 140%)`
export const cover = (t: Tour) => { const p = [...(t.tour_photos || [])].sort((a, b) => a.sort_order - b.sort_order)[0]; return p ? `center/cover url(${p.url})` : art(t.title) }
export const hours = (m: number) => m >= 60 ? `${Math.round(m / 6) / 10} h` : `${m} min`
export default function TourCard({ t }: { t: Tour }) {
  return (<Link to={`/tours/${t.id}`} className="card">
    <div className="art" style={{ background: cover(t) }}>{t.destinations?.name}</div>
    <div className="body"><h3>{t.title}</h3>
      <p className="muted">{hours(t.duration_minutes)} · up to {t.max_guests} guests</p>
      <p className="price">{money(t.price_cents, t.currency)} <span className="muted">per guest</span></p></div></Link>)
}
