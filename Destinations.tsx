import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import TourCard, { Tour, art } from './TourCard'
type Dest = { id: string; name: string; slug: string; description: string; countries?: { name: string } | null }
export function Destinations() {
  const [d, setD] = useState<Dest[]>([])
  useEffect(() => { supabase.from('destinations').select('id,name,slug,description,countries(name)').order('name').then(({ data }) => setD((data as unknown as Dest[]) || [])) }, [])
  return <div className="wrap section"><h1 style={{ fontSize: '2.4rem' }}>Destinations</h1>
    <div className="grid">{d.map(x => <Link key={x.id} to={`/destinations/${x.slug}`} className="card"><div className="art" style={{ background: art(x.name) }}>{x.name}</div>
      <div className="body"><span className="tag">{x.countries?.name}</span><p className="muted">{x.description}</p></div></Link>)}</div></div>
}
export function DestinationDetail() {
  const { slug } = useParams(); const [d, setD] = useState<Dest | null>(null); const [t, setT] = useState<Tour[]>([])
  useEffect(() => {
    supabase.from('destinations').select('id,name,slug,description,countries(name)').eq('slug', slug!).single().then(({ data }) => {
      const x = data as unknown as Dest | null; setD(x)
      if (x) supabase.from('tours').select('*, destinations(name,slug), tour_photos(url,sort_order)').eq('destination_id', x.id).eq('status', 'published').then(({ data }) => setT((data as Tour[]) || []))
    })
  }, [slug])
  if (!d) return <div className="wrap section">Loading…</div>
  return <div className="wrap section"><h1 style={{ fontSize: '2.6rem' }}>{d.name}</h1><p className="muted">{d.description}</p>
    <h2>Experiences in {d.name}</h2>{t.length ? <div className="grid">{t.map(x => <TourCard key={x.id} t={x} />)}</div> : <p className="muted">No experiences here yet.</p>}</div>
}
