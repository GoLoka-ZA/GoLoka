import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'
import TourCard, { Tour } from './TourCard'
type Row = { tour_id: string | null; guide_id: string | null; tours: Tour | null; guide_profiles: { id: string; headline: string | null; city: string | null; profiles: { full_name: string | null } | null } | null }
export default function Favourites() {
  const [rows, setRows] = useState<Row[]>([])
  const load = useCallback(() => { supabase.from('favourites').select('tour_id,guide_id, tours(*, destinations(name,slug), tour_photos(url,sort_order)), guide_profiles(id,headline,city,profiles(full_name))')
    .then(({ data }) => setRows((data as unknown as Row[]) || [])) }, [])
  useEffect(load, [load])
  const remove = async (col: 'tour_id' | 'guide_id', id: string) => { await supabase.from('favourites').delete().eq(col, id); load() }
  return <div className="wrap section"><h1 style={{ fontSize: '2.2rem' }}>Favourites</h1>
    {rows.length === 0 && <p className="muted">Nothing saved yet. Use Save on an experience or guide.</p>}
    <div className="grid">{rows.map((r, i) => r.tours ? <div key={i}><TourCard t={r.tours} /><button className="btn small ghost" style={{ marginTop: 6 }} onClick={() => remove('tour_id', r.tour_id!)}>Remove</button></div> :
      r.guide_profiles ? <div className="card" key={i}><div className="body"><h3>{r.guide_profiles.profiles?.full_name}</h3><p>{r.guide_profiles.headline}</p><p className="muted">{r.guide_profiles.city}</p>
        <button className="btn small ghost" onClick={() => remove('guide_id', r.guide_id!)}>Remove</button></div></div> : null)}</div></div>
}
