import { useEffect, useState, FormEvent, useCallback } from 'react'
import { supabase, money } from './supabase'
import { useAuth } from './authContext'
import MyTours from './MyTours'
type B = { id: string; day: string; guests: number; status: string; total_cents: number; guide_payout_cents: number; currency: string; tour_id: string; tours: { title: string } | null }
const cls = (s: string) => s === 'accepted' || s === 'completed' ? 'ok' : s === 'pending' ? 'warn' : 'no'
function Bookings({ guide }: { guide: boolean }) {
  const [b, setB] = useState<B[]>([]); const [err, setErr] = useState('')
  const load = useCallback(() => { supabase.from('bookings').select('*, tours(title)').order('day', { ascending: false }).then(({ data }) => setB((data as unknown as B[]) || [])) }, [])
  useEffect(load, [load])
  const act = async (id: string, s: string) => { const { error } = await supabase.rpc('set_booking_status', { p_booking: id, p_status: s }); setErr(error?.message || ''); load() }
  const review = async (id: string) => {
    const r = Number(prompt('Rating 1-5')); if (!r) return; const c = prompt('Comment (optional)') || ''
    const { error } = await supabase.rpc('submit_review', { p_booking: id, p_rating: r, p_comment: c }); setErr(error?.message || ''); 
  }
  return <div className="panel"><h2>{guide ? 'Booking requests' : 'My bookings'}</h2>{err && <div className="notice error" role="alert">{err}</div>}
    {b.length === 0 ? <p className="muted">No bookings yet.</p> : <div className="tablewrap"><table><thead><tr><th>Tour</th><th>Date</th><th>Guests</th><th>{guide ? 'You receive' : 'Total'}</th><th>Status</th><th /></tr></thead><tbody>
      {b.map(x => <tr key={x.id}><td>{x.tours?.title}</td><td>{x.day}</td><td>{x.guests}</td>
        <td>{money(guide ? x.guide_payout_cents : x.total_cents, x.currency)}</td><td><span className={`tag ${cls(x.status)}`}>{x.status}</span></td>
        <td className="row">{guide && x.status === 'pending' && <><button className="btn small" onClick={() => act(x.id, 'accepted')}>Accept</button><button className="btn small bad" onClick={() => act(x.id, 'rejected')}>Reject</button></>}
          {guide && x.status === 'accepted' && <button className="btn small" onClick={() => act(x.id, 'completed')}>Mark completed</button>}
          {!guide && (x.status === 'pending' || x.status === 'accepted') && <button className="btn small ghost" onClick={() => act(x.id, 'cancelled')}>Cancel</button>}
          {!guide && x.status === 'completed' && <button className="btn small" onClick={() => review(x.id)}>Review</button>}</td></tr>)}</tbody></table></div>}</div>
}
type GP = { headline: string | null; bio: string | null; city: string | null; languages: string[]; status: string; verified: boolean }
type Dest = { id: string; name: string }
function GuideArea() {
  const { session } = useAuth(); const uid = session!.user.id
  const [g, setG] = useState<GP | null>(null); const [msg, setMsg] = useState(''); const [dests, setDests] = useState<Dest[]>([])
  useEffect(() => {
    supabase.from('guide_profiles').select('headline,bio,city,languages,status,verified').eq('id', uid).single().then(({ data }) => setG(data as GP))
    supabase.from('destinations').select('id,name').order('name').then(({ data }) => setDests(data || []))
  }, [uid])
  const save = async (e: FormEvent<HTMLFormElement>, submitForReview = false) => {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form)
    const patch: Record<string, unknown> = { headline: f.get('headline'), bio: f.get('bio'), city: f.get('city'), languages: String(f.get('languages')).split(',').map(s => s.trim().toLowerCase()).filter(Boolean) }
    if (submitForReview) patch.status = 'pending'
    const { error } = await supabase.from('guide_profiles').update(patch).eq('id', uid); setMsg(error ? error.message : 'Saved.')
    if (!error) supabase.from('guide_profiles').select('headline,bio,city,languages,status,verified').eq('id', uid).single().then(({ data }) => setG(data as GP))
  }
  const upload = async (file: File) => {
    const path = `${uid}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
    const up = await supabase.storage.from('guide-documents').upload(path, file)
    if (up.error) return setMsg(up.error.message)
    const { error } = await supabase.from('guide_documents').insert({ guide_id: uid, doc_type: 'licence', storage_path: path }); setMsg(error ? error.message : 'Document uploaded privately.')
  }
  const avatar = async (f: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024) return setMsg('Photo must be JPG, PNG or WebP, up to 5 MB.')
    const path = `${uid}/avatar-${Date.now()}`; const up = await supabase.storage.from('avatars').upload(path, f); if (up.error) return setMsg(up.error.message)
    const { error } = await supabase.from('profiles').update({ avatar_url: supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl }).eq('id', uid); setMsg(error ? error.message : 'Profile photo updated.')
  }
  const addTour = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const list = (k: string) => String(f.get(k) || '').split('\n').map(s => s.trim()).filter(Boolean)
    const { error } = await supabase.from('tours').insert({ guide_id: uid, destination_id: f.get('dest'), title: f.get('title'), description: f.get('description'),
      price_cents: Math.round(Number(f.get('price')) * 100), currency: String(f.get('currency')).toUpperCase(), duration_minutes: Number(f.get('minutes')),
      max_guests: Number(f.get('max')), includes: list('includes'), excludes: list('excludes'), languages: g?.languages || [], status: 'pending' })
    setMsg(error ? error.message : 'Tour submitted for admin approval.'); if (!error) form.reset()
  }
  if (!g) return null
  return <>
    <div className="panel"><h2>Guide profile</h2><p>Status: <span className={`tag ${g.status === 'approved' ? 'ok' : g.status === 'pending' ? 'warn' : 'no'}`}>{g.status}</span> {g.verified && <span className="tag ok">Verified</span>}</p>
      <form onSubmit={e => save(e)}>
        <label htmlFor="h">Headline</label><input id="h" name="headline" defaultValue={g.headline || ''} />
        <label htmlFor="b">About you and your experience</label><textarea id="b" name="bio" rows={4} defaultValue={g.bio || ''} />
        <label htmlFor="c">City</label><input id="c" name="city" defaultValue={g.city || ''} />
        <label htmlFor="l">Languages (codes, comma separated)</label><input id="l" name="languages" defaultValue={g.languages.join(', ')} placeholder="en, zu, fr" />
        <div className="row" style={{ marginTop: '1rem' }}><button className="btn alt">Save</button>
        </div></form>
      <h3 style={{ marginTop: '1.2rem' }}>Profile photo</h3><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => e.target.files?.[0] && avatar(e.target.files[0])} aria-label="Upload profile photo" />
      <h3 style={{ marginTop: '1.2rem' }}>Verification documents</h3><p className="muted">Stored privately. Only you and GoLoka administrators can open them.</p>
      <input type="file" accept=".pdf,image/*" onChange={e => e.target.files?.[0] && upload(e.target.files[0])} aria-label="Upload verification document" />
      {(g.status === 'draft' || g.status === 'rejected') && <p><button className="btn" onClick={async () => { const { error } = await supabase.from('guide_profiles').update({ status: 'pending' }).eq('id', uid); setMsg(error ? error.message : 'Submitted for review.'); setG({ ...g, status: 'pending' }) }}>Submit for approval</button></p>}
      {msg && <div className="notice" role="status">{msg}</div>}</div>
    {g.status === 'approved' && <div className="panel"><h2>Add a tour</h2><form onSubmit={addTour}>
      <label htmlFor="t">Title</label><input id="t" name="title" required minLength={5} />
      <label htmlFor="de">Destination</label><select id="de" name="dest" required>{dests.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
      <label htmlFor="ds">Description</label><textarea id="ds" name="description" rows={4} required />
      <div className="grid"><div><label htmlFor="p">Price per guest</label><input id="p" name="price" type="number" min="0" step="0.01" required /></div>
        <div><label htmlFor="cu">Currency (3 letters)</label><input id="cu" name="currency" defaultValue="ZAR" maxLength={3} minLength={3} required /></div>
        <div><label htmlFor="m">Duration (minutes)</label><input id="m" name="minutes" type="number" min="15" required /></div>
        <div><label htmlFor="mx">Max guests</label><input id="mx" name="max" type="number" min="1" defaultValue={8} required /></div></div>
      <label htmlFor="i">Included (one per line)</label><textarea id="i" name="includes" rows={2} /><label htmlFor="x">Not included (one per line)</label><textarea id="x" name="excludes" rows={2} />
      <p><button className="btn">Submit tour for approval</button></p></form></div>}
    <MyTours uid={uid} />
    <Bookings guide /></>
}
export default function Dashboard() {
  const { profile } = useAuth()
  return <div className="wrap section"><h1 style={{ fontSize: '2.2rem' }}>Hello{profile?.full_name ? `, ${profile.full_name}` : ''}</h1>
    {profile?.role === 'guide' ? <GuideArea /> : <Bookings guide={false} />}</div>
}
