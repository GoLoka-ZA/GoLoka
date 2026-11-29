import { useEffect, useState, useCallback } from 'react'
import { supabase, money } from './supabase'
type G = { id: string; status: string; headline: string | null; profiles: { full_name: string | null } | null }
type T = { id: string; title: string; status: string; price_cents: number; currency: string }
type Doc = { id: string; guide_id: string; storage_path: string }
type U = { id: string; role: string; full_name: string | null; is_suspended: boolean }
type R = { id: string; rating: number; comment: string | null; status: string }
type B = { id: string; day: string; status: string; guests: number; total_cents: number; commission_cents: number; currency: string; tours: { title: string } | null }
type D = { id: string; name: string; slug: string; country_code: string; is_active: boolean }
type C = { code: string; name: string; default_currency: string }
const tabs = ['Overview', 'Guides', 'Tours', 'Bookings', 'Reviews', 'Users', 'Places', 'Settings'] as const
export default function Admin() {
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview'); const [msg, setMsg] = useState('')
  const [g, setG] = useState<G[]>([]); const [t, setT] = useState<T[]>([]); const [docs, setDocs] = useState<Doc[]>([]); const [u, setU] = useState<U[]>([]); const [r, setR] = useState<R[]>([])
  const [b, setB] = useState<B[]>([]); const [d, setD] = useState<D[]>([]); const [c, setC] = useState<C[]>([]); const [rate, setRate] = useState('')
  const load = useCallback(() => {
    supabase.from('guide_profiles').select('id,status,headline,profiles(full_name)').order('created_at', { ascending: false }).then(({ data }) => setG((data as unknown as G[]) || []))
    supabase.from('tours').select('id,title,status,price_cents,currency').order('created_at', { ascending: false }).then(({ data }) => setT(data || []))
    supabase.from('guide_documents').select('id,guide_id,storage_path').then(({ data }) => setDocs(data || []))
    supabase.from('profiles').select('id,role,full_name,is_suspended').order('created_at', { ascending: false }).then(({ data }) => setU(data || []))
    supabase.from('reviews').select('id,rating,comment,status').order('created_at', { ascending: false }).then(({ data }) => setR(data || []))
    supabase.from('bookings').select('id,day,status,guests,total_cents,commission_cents,currency,tours(title)').order('created_at', { ascending: false }).then(({ data }) => setB((data as unknown as B[]) || []))
    supabase.from('destinations').select('id,name,slug,country_code,is_active').order('name').then(({ data }) => setD(data || []))
    supabase.from('countries').select('code,name,default_currency').order('name').then(({ data }) => setC(data || []))
    supabase.from('platform_settings').select('value').eq('key', 'commission_rate').single().then(({ data }) => setRate(String(Math.round(Number(data?.value ?? 0.2) * 10000) / 100)))
  }, [])
  useEffect(load, [load])
  const done = (e: { message: string } | null, ok = 'Saved.') => { setMsg(e ? e.message : ok); load() }
  const guide = async (id: string, status: string) => done((await supabase.from('guide_profiles').update({ status, verified: status === 'approved' }).eq('id', id)).error)
  const tour = async (id: string, status: string) => done((await supabase.from('tours').update({ status }).eq('id', id)).error)
  const review = async (id: string, status: string) => done((await supabase.from('reviews').update({ status }).eq('id', id)).error)
  const suspend = async (id: string, v: boolean) => done((await supabase.from('profiles').update({ is_suspended: v }).eq('id', id)).error)
  const bstatus = async (id: string, s: string) => done((await supabase.rpc('set_booking_status', { p_booking: id, p_status: s })).error)
  const openDoc = async (p: string) => { const { data, error } = await supabase.storage.from('guide-documents').createSignedUrl(p, 60); error ? setMsg(error.message) : window.open(data.signedUrl, '_blank', 'noopener') }
  const saveRate = async () => { const n = Number(rate) / 100; if (!(n >= 0 && n <= 0.5)) return setMsg('Commission must be between 0 and 50%.'); done((await supabase.from('platform_settings').update({ value: n }).eq('key', 'commission_rate')).error, 'Commission saved. It applies to new bookings.') }
  const addDest = async (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = e.currentTarget; const f = new FormData(form)
    done((await supabase.from('destinations').insert({ name: f.get('name'), slug: String(f.get('slug')).toLowerCase().replace(/[^a-z0-9-]/g, '-'), country_code: f.get('country'), description: f.get('description'), timezone: f.get('tz') || 'UTC' })).error); form.reset() }
  const addCountry = async (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const form = e.currentTarget; const f = new FormData(form)
    done((await supabase.from('countries').insert({ code: String(f.get('code')).toUpperCase(), name: f.get('name'), default_currency: String(f.get('cur')).toUpperCase(), verification_requirements: f.get('req') || null })).error); form.reset() }
  const money_by: Record<string, { gross: number; comm: number; n: number }> = {}
  b.filter(x => x.status === 'accepted' || x.status === 'completed').forEach(x => { const m = (money_by[x.currency] ||= { gross: 0, comm: 0, n: 0 }); m.gross += x.total_cents; m.comm += x.commission_cents; m.n++ })
  const count = (s: string) => b.filter(x => x.status === s).length
  return <div className="wrap section"><h1 style={{ fontSize: '2.2rem' }}>Administration</h1>
    <div className="row" role="tablist" style={{ marginBottom: '1rem' }}>{tabs.map(x => <button key={x} role="tab" aria-selected={tab === x} className={`btn small ${tab === x ? '' : 'ghost'}`} onClick={() => setTab(x)}>{x}</button>)}</div>
    {msg && <div className="notice" role="status">{msg}</div>}
    {tab === 'Overview' && <div className="panel"><h2>Platform activity</h2>
      <p>Users: {u.length} ({u.filter(x => x.role === 'guide').length} guides) · Guides awaiting approval: {g.filter(x => x.status === 'pending').length} · Tours awaiting approval: {t.filter(x => x.status === 'pending').length} · Reported reviews: {r.filter(x => x.status === 'reported').length}</p>
      <p>Bookings: {count('pending')} pending, {count('accepted')} accepted, {count('completed')} completed, {count('rejected') + count('cancelled')} rejected or cancelled</p>
      <h3>Revenue (accepted and completed bookings, before payment fees)</h3>{Object.keys(money_by).length === 0 ? <p className="muted">No revenue yet.</p> :
        <div className="tablewrap"><table><thead><tr><th>Currency</th><th>Bookings</th><th>Booked value</th><th>GoLoka commission</th></tr></thead><tbody>{Object.entries(money_by).map(([k, v]) => <tr key={k}><td>{k}</td><td>{v.n}</td><td>{money(v.gross, k)}</td><td>{money(v.comm, k)}</td></tr>)}</tbody></table></div>}
      <p className="muted">Figures are booking records, not money received. Payments are not active yet.</p></div>}
    {tab === 'Guides' && <div className="panel"><h2>Guides</h2><div className="tablewrap"><table><tbody>{g.map(x => <tr key={x.id}><td>{x.profiles?.full_name}<br /><span className="muted">{x.headline}</span></td><td><span className="tag">{x.status}</span></td>
      <td className="row">{docs.filter(y => y.guide_id === x.id).map(y => <button key={y.id} className="btn small ghost" onClick={() => openDoc(y.storage_path)}>View document</button>)}
        <button className="btn small" onClick={() => guide(x.id, 'approved')}>Approve</button><button className="btn small ghost" onClick={() => guide(x.id, 'rejected')}>Reject</button><button className="btn small bad" onClick={() => guide(x.id, 'suspended')}>Suspend</button></td></tr>)}</tbody></table></div></div>}
    {tab === 'Tours' && <div className="panel"><h2>Tours</h2><div className="tablewrap"><table><tbody>{t.map(x => <tr key={x.id}><td>{x.title}</td><td>{money(x.price_cents, x.currency)}</td><td><span className="tag">{x.status}</span></td>
      <td className="row"><button className="btn small" onClick={() => tour(x.id, 'published')}>Publish</button><button className="btn small bad" onClick={() => tour(x.id, 'rejected')}>Reject</button></td></tr>)}</tbody></table></div></div>}
    {tab === 'Bookings' && <div className="panel"><h2>Bookings</h2><div className="tablewrap"><table><tbody>{b.map(x => <tr key={x.id}><td>{x.tours?.title}</td><td>{x.day}</td><td>{x.guests} guests</td><td>{money(x.total_cents, x.currency)}</td><td><span className="tag">{x.status}</span></td>
      <td>{(x.status === 'pending' || x.status === 'accepted') && <button className="btn small bad" onClick={() => bstatus(x.id, 'cancelled')}>Cancel</button>}</td></tr>)}</tbody></table></div></div>}
    {tab === 'Reviews' && <div className="panel"><h2>Reviews</h2>{r.length === 0 && <p className="muted">No reviews yet.</p>}{r.map(x => <p key={x.id}><strong>{x.rating}/5</strong> {x.comment} <span className={`tag ${x.status === 'visible' ? 'ok' : 'warn'}`}>{x.status}</span>
      {x.status !== 'hidden' && <button className="btn small bad" onClick={() => review(x.id, 'hidden')}>Hide</button>} {x.status !== 'visible' && <button className="btn small" onClick={() => review(x.id, 'visible')}>Restore</button>}</p>)}</div>}
    {tab === 'Users' && <div className="panel"><h2>Users</h2><div className="tablewrap"><table><tbody>{u.map(x => <tr key={x.id}><td>{x.full_name || 'Unnamed'}</td><td><span className="tag">{x.role}</span></td><td>{x.is_suspended && <span className="tag no">suspended</span>}</td>
      <td>{x.role !== 'admin' && <button className={`btn small ${x.is_suspended ? '' : 'bad'}`} onClick={() => suspend(x.id, !x.is_suspended)}>{x.is_suspended ? 'Reinstate' : 'Suspend'}</button>}</td></tr>)}</tbody></table></div></div>}
    {tab === 'Places' && <><div className="panel"><h2>Countries</h2><p>{c.map(x => <span className="tag" key={x.code}>{x.name} ({x.default_currency})</span>)}</p>
      <form onSubmit={addCountry} className="grid"><input name="code" placeholder="Code, e.g. KE" maxLength={2} required aria-label="Country code" /><input name="name" placeholder="Country name" required aria-label="Country name" /><input name="cur" placeholder="Currency, e.g. KES" maxLength={3} required aria-label="Currency" /><input name="req" placeholder="Guide verification requirements" aria-label="Verification requirements" /><button className="btn">Add country</button></form></div>
      <div className="panel"><h2>Destinations</h2>{d.map(x => <p key={x.id}>{x.name} ({x.country_code}) <span className={`tag ${x.is_active ? 'ok' : 'no'}`}>{x.is_active ? 'active' : 'hidden'}</span>
        <button className="btn small ghost" onClick={async () => done((await supabase.from('destinations').update({ is_active: !x.is_active }).eq('id', x.id)).error)}>{x.is_active ? 'Hide' : 'Show'}</button></p>)}
        <form onSubmit={addDest} className="grid"><input name="name" placeholder="Name" required aria-label="Destination name" /><input name="slug" placeholder="url-name" required aria-label="URL name" /><select name="country" required aria-label="Country">{c.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}</select><input name="tz" placeholder="Time zone, e.g. Africa/Nairobi" aria-label="Time zone" /><input name="description" placeholder="Short description" aria-label="Description" /><button className="btn">Add destination</button></form></div></>}
    {tab === 'Settings' && <div className="panel"><h2>Commission</h2><div className="row"><input style={{ maxWidth: 120 }} type="number" step="0.5" value={rate} onChange={e => setRate(e.target.value)} aria-label="Commission percent" />%<button className="btn" onClick={saveRate}>Save</button></div>
      <p className="muted">Applies to new booking requests only. Existing bookings keep the rate they were made with.</p></div>}
  </div>
}
