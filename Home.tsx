import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState, FormEvent } from 'react'
import { supabase } from './supabase'
import TourCard, { Tour, art } from './TourCard'
type Dest = { id: string; name: string; slug: string; description: string }
export default function Home() {
  const nav = useNavigate()
  const [dests, setDests] = useState<Dest[]>([])
  const [tours, setTours] = useState<Tour[]>([])
  const [q, setQ] = useState(''); const [d, setD] = useState('')
  useEffect(() => {
    supabase.from('destinations').select('id,name,slug,description').limit(6).then(({ data }) => setDests((data as Dest[]) || []))
    supabase.from('tours').select('*, destinations(name,slug), tour_photos(url,sort_order)').eq('status', 'published').limit(6).then(({ data }) => setTours((data as Tour[]) || []))
  }, [])
  const go = (e: FormEvent) => { e.preventDefault(); nav(`/tours?q=${encodeURIComponent(q)}&dest=${d}`) }
  return (<>
    <section className="hero"><svg className="route" viewBox="0 0 400 420" aria-hidden="true">
      <path className="dash" d="M30 380 C 120 330, 60 240, 170 220 S 300 150, 250 90 S 330 30, 370 40" fill="none" stroke="#F2A93B" strokeWidth="3" strokeDasharray="4 10" strokeLinecap="round" />
      {[[30, 380, 'Johannesburg'], [170, 220, 'Lisbon'], [250, 90, 'Marrakech'], [370, 40, 'Kyoto']].map(([x, y, n]) => (
        <g key={n as string}><circle cx={x as number} cy={y as number} r="9" fill="#2FB5A0" stroke="#fff" strokeWidth="3" />
          <text x={(x as number) - 14} y={(y as number) + 28} fill="#fff" fontSize="15" fontFamily="Figtree">{n}</text></g>))}
    </svg>
      <div className="wrap" style={{ position: 'relative' }}>
        <h1>Walk the city with someone who lives there.</h1>
        <p className="lead">Book directly with independent local guides in destinations around the world.</p>
        <form className="searchbar" onSubmit={go} role="search">
          <input aria-label="What do you want to do?" placeholder="Street food, history, hiking…" value={q} onChange={e => setQ(e.target.value)} />
          <select aria-label="Destination" value={d} onChange={e => setD(e.target.value)}><option value="">Any destination</option>
            {dests.map(x => <option key={x.id} value={x.slug}>{x.name}</option>)}</select>
          <button className="btn">Search</button></form>
      </div></section>
    <section className="section"><div className="wrap"><h2>Popular destinations</h2>
      <div className="grid">{dests.map(x => <Link key={x.id} to={`/destinations/${x.slug}`} className="card">
        <div className="art" style={{ background: art(x.name) }}>{x.name}</div><div className="body muted">{x.description}</div></Link>)}</div>
      {dests.length === 0 && <p className="muted">Destinations will appear here once the database is connected.</p>}</div></section>
    <section className="section band"><div className="wrap"><h2>Local experiences</h2>
      {tours.length ? <div className="grid">{tours.map(t => <TourCard key={t.id} t={t} />)}</div> :
        <p className="muted">No experiences are published yet. Guides are being verified – check back soon.</p>}</div></section>
    <section className="section"><div className="wrap"><h2>How GoLoka works</h2>
      <div className="steps"><div><h3>Find an experience</h3><p>Search by destination, category, price and language.</p></div>
        <div><h3>Send a request</h3><p>Pick a date and group size. The guide replies directly.</p></div>
        <div><h3>Meet your guide</h3><p>Once accepted, you are set. Leave a review after the tour.</p></div></div></div></section>
    <section className="section band"><div className="wrap"><h2>Why book with a local</h2>
      <div className="steps"><div><h3>Real knowledge</h3><p>Guides share the places they actually go.</p></div>
        <div><h3>Verified guides</h3><p>The “Verified” badge appears only after our team approves a guide.</p></div>
        <div><h3>Money stays local</h3><p>You book with independent people, not a faceless operator.</p></div></div></div></section>
    <section className="section"><div className="wrap"><div className="join"><h2>Share your city. Earn on your terms.</h2>
      <p>Create a profile, list your tours and set your own prices and availability.</p><Link className="btn" to="/guide/register">Apply as a guide</Link></div></div></section>
  </>)
}
