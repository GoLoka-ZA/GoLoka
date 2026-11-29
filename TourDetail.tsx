import { useParams, Link } from 'react-router-dom'
import { useEffect, useState, FormEvent } from 'react'
import { supabase, money } from './supabase'
import { useAuth } from './authContext'
import { Tour, cover, hours } from './TourCard'
export default function TourDetail() {
  const { id } = useParams(); const { session } = useAuth()
  const [t, setT] = useState<Tour | null>(null); const [day, setDay] = useState(''); const [guests, setGuests] = useState(1)
  const [note, setNote] = useState(''); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [reviews, setReviews] = useState<{ id: string; rating: number; comment: string | null }[]>([])
  useEffect(() => {
    supabase.from('tours').select('*, destinations(name,slug), tour_photos(url,sort_order)').eq('id', id!).single().then(({ data }) => setT(data as Tour | null))
    supabase.from('reviews').select('id,rating,comment').eq('tour_id', id!).eq('status', 'visible').then(({ data }) => setReviews(data || []))
  }, [id])
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg(null)
    const { error } = await supabase.rpc('create_booking_request', { p_tour: id, p_day: day, p_guests: guests, p_note: note || null })
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Request sent. The guide will accept or reject it. Track it in your dashboard.' })
  }
  const fav = async () => {
    const { error } = await supabase.from('favourites').insert({ tourist_id: session!.user.id, tour_id: id })
    setMsg({ ok: !error, text: error ? 'Already saved or unavailable.' : 'Saved to favourites.' })
  }
  if (!t) return <div className="wrap section">Loading…</div>
  const avg = reviews.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : null
  return <div className="wrap section"><div style={{ height: 220, borderRadius: 16, background: cover(t) }} />
    <h1 style={{ fontSize: '2.4rem', marginTop: '1rem' }}>{t.title}</h1>
    <p className="muted">{t.destinations?.name} · {hours(t.duration_minutes)} · up to {t.max_guests} guests {avg && `· ${avg}/5 (${reviews.length})`}</p>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', alignItems: 'start' }}>
      <div><p style={{ whiteSpace: 'pre-line' }}>{t.description}</p>
        {t.includes.length > 0 && <><h3>Included</h3><ul>{t.includes.map(x => <li key={x}>{x}</li>)}</ul></>}
        {t.excludes.length > 0 && <><h3>Not included</h3><ul>{t.excludes.map(x => <li key={x}>{x}</li>)}</ul></>}
        {reviews.length > 0 && <><h3>Reviews</h3>{reviews.map(r => <p key={r.id}><strong>{r.rating}/5</strong> {r.comment} {session && <button className="btn small ghost" onClick={async () => { await supabase.rpc('report_review', { p_review: r.id }); setMsg({ ok: true, text: 'Thanks, the review was reported to our team.' }) }}>Report</button>}</p>)}</>}</div>
      <form className="panel" onSubmit={submit}><h3>{money(t.price_cents, t.currency)} <span className="muted" style={{ fontWeight: 400 }}>per guest</span></h3>
        {!session ? <p><Link to="/login">Log in</Link> or <Link to="/register">create an account</Link> to request this tour.</p> : <>
          <label htmlFor="d">Preferred date</label><input id="d" type="date" required value={day} min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} onChange={e => setDay(e.target.value)} />
          <label htmlFor="g">Guests</label><input id="g" type="number" min={1} max={t.max_guests} value={guests} onChange={e => setGuests(Number(e.target.value))} />
          <label htmlFor="n">Message to the guide (optional)</label><textarea id="n" maxLength={500} value={note} onChange={e => setNote(e.target.value)} />
          <p>Estimated total: <strong>{money(t.price_cents * guests, t.currency)}</strong>. You pay nothing now.</p>
          <div className="row"><button className="btn">Send booking request</button><Link className="btn ghost" to={`/messages?to=${t.guide_id}`}>Message guide</Link><button type="button" className="btn ghost" onClick={fav}>Save</button></div></>}
        {msg && <div className={`notice ${msg.ok ? 'okmsg' : 'error'}`} role="status">{msg.text}</div>}</form></div></div>
}
