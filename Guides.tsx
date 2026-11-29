import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from './supabase'
import { useAuth } from './authContext'
import TourCard, { Tour } from './TourCard'
type G = { id: string; headline: string | null; bio?: string | null; city: string | null; languages: string[]; verified: boolean; profiles: { full_name: string | null; avatar_url: string | null } | null }
const Avatar = ({ g }: { g: G }) => g.profiles?.avatar_url ? <img src={g.profiles.avatar_url} alt="" width={64} height={64} style={{ borderRadius: '50%', objectFit: 'cover' }} /> : null
export default function Guides() {
  const [g, setG] = useState<G[]>([])
  useEffect(() => { supabase.from('guide_profiles').select('id,headline,city,languages,verified,profiles(full_name,avatar_url)').eq('status', 'approved').then(({ data }) => setG((data as unknown as G[]) || [])) }, [])
  return <div className="wrap section"><h1 style={{ fontSize: '2.4rem' }}>Local guides</h1>
    {g.length ? <div className="grid">{g.map(x => <Link to={`/guides/${x.id}`} className="card" key={x.id}><div className="body"><Avatar g={x} /><h3>{x.profiles?.full_name}</h3>
      {x.verified && <span className="tag ok">Verified</span>}<p>{x.headline}</p><p className="muted">{x.city} · {x.languages.join(', ')}</p></div></Link>)}</div>
      : <p className="muted">No guides are listed yet. Guides appear here once approved.</p>}</div>
}
export function GuideDetail() {
  const { id } = useParams(); const { session } = useAuth(); const [g, setG] = useState<G | null>(null); const [t, setT] = useState<Tour[]>([]); const [msg, setMsg] = useState('')
  useEffect(() => {
    supabase.from('guide_profiles').select('id,headline,bio,city,languages,verified,profiles(full_name,avatar_url)').eq('id', id!).single().then(({ data }) => setG(data as unknown as G))
    supabase.from('tours').select('*, destinations(name,slug), tour_photos(url,sort_order)').eq('guide_id', id!).eq('status', 'published').then(({ data }) => setT((data as Tour[]) || []))
  }, [id])
  const fav = async () => { const { error } = await supabase.from('favourites').insert({ tourist_id: session!.user.id, guide_id: id }); setMsg(error ? 'Already saved or unavailable.' : 'Saved to favourites.') }
  if (!g) return <div className="wrap section">Loading…</div>
  return <div className="wrap section"><Avatar g={g} /><h1 style={{ fontSize: '2.4rem' }}>{g.profiles?.full_name} {g.verified && <span className="tag ok">Verified</span>}</h1>
    <p className="muted">{g.city} · Speaks {g.languages.join(', ')}</p><p>{g.headline}</p><p style={{ whiteSpace: 'pre-line' }}>{g.bio}</p>
    {session && <div className="row"><Link className="btn" to={`/messages?to=${g.id}`}>Message</Link><button className="btn ghost" onClick={fav}>Save guide</button></div>}{msg && <p role="status">{msg}</p>}
    <h2 style={{ marginTop: '2rem' }}>Experiences</h2>{t.length ? <div className="grid">{t.map(x => <TourCard key={x.id} t={x} />)}</div> : <p className="muted">No published experiences yet.</p>}</div>
}
