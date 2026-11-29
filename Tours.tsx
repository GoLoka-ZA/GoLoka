import { useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import TourCard, { Tour } from './TourCard'
export default function Tours() {
  const [sp, setSp] = useSearchParams()
  const [tours, setTours] = useState<Tour[]>([]); const [dests, setDests] = useState<{ id: string; name: string; slug: string }[]>([])
  const [cats, setCats] = useState<{ id: number; name: string }[]>([])
  const q = sp.get('q') || '', dest = sp.get('dest') || '', cat = sp.get('cat') || '', max = sp.get('max') || '', lang = sp.get('lang') || '', dur = sp.get('dur') || ''
  useEffect(() => {
    supabase.from('destinations').select('id,name,slug').order('name').then(({ data }) => setDests(data || []))
    supabase.from('tour_categories').select('id,name').then(({ data }) => setCats(data || []))
  }, [])
  useEffect(() => {
    let query = supabase.from('tours').select('*, destinations!inner(name,slug), tour_photos(url,sort_order)').eq('status', 'published')
    if (q) query = query.ilike('title', `%${q.replace(/[%,]/g, '')}%`)
    if (dest) query = query.eq('destinations.slug', dest)
    if (cat) query = query.eq('category_id', Number(cat))
    if (max) query = query.lte('price_cents', Number(max) * 100)
    if (lang) query = query.contains('languages', [lang])
    if (dur) query = query.lte('duration_minutes', Number(dur))
    query.then(({ data }) => setTours((data as Tour[]) || []))
  }, [q, dest, cat, max, lang, dur])
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n) }
  return <div className="wrap section"><h1 style={{ fontSize: '2.4rem' }}>Experiences</h1>
    <div className="panel grid">
      <div><label htmlFor="q">Search</label><input id="q" value={q} onChange={e => set('q', e.target.value)} /></div>
      <div><label htmlFor="dest">Destination</label><select id="dest" value={dest} onChange={e => set('dest', e.target.value)}><option value="">Any</option>{dests.map(d => <option key={d.id} value={d.slug}>{d.name}</option>)}</select></div>
      <div><label htmlFor="cat">Category</label><select id="cat" value={cat} onChange={e => set('cat', e.target.value)}><option value="">Any</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div><label htmlFor="max">Max price per guest</label><input id="max" type="number" min="0" value={max} onChange={e => set('max', e.target.value)} /></div>
      <div><label htmlFor="dur">Max duration (minutes)</label><input id="dur" type="number" min="0" value={dur} onChange={e => set('dur', e.target.value)} /></div>
      <div><label htmlFor="lang">Language code (e.g. en)</label><input id="lang" value={lang} onChange={e => set('lang', e.target.value.toLowerCase())} /></div>
    </div>
    {tours.length ? <div className="grid">{tours.map(t => <TourCard key={t.id} t={t} />)}</div> : <p className="muted">No experiences match these filters.</p>}</div>
}
