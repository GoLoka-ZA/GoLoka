import { useEffect, useState, useCallback } from 'react'
import { supabase } from './supabase'
type T = { id: string; title: string; status: string; tour_photos: { id: string; url: string }[] }
type A = { id: string; day: string }
export default function MyTours({ uid }: { uid: string }) {
  const [t, setT] = useState<T[]>([]); const [open, setOpen] = useState(''); const [blocked, setBlocked] = useState<A[]>([]); const [day, setDay] = useState(''); const [msg, setMsg] = useState('')
  const load = useCallback(() => { supabase.from('tours').select('id,title,status,tour_photos(id,url)').eq('guide_id', uid).order('created_at', { ascending: false }).then(({ data }) => setT((data as unknown as T[]) || [])) }, [uid])
  useEffect(load, [load])
  const loadAvail = useCallback((id: string) => { supabase.from('availability').select('id,day').eq('tour_id', id).eq('is_available', false).order('day').then(({ data }) => setBlocked(data || [])) }, [])
  const toggle = (id: string) => { setOpen(open === id ? '' : id); setMsg(''); if (open !== id) loadAvail(id) }
  const upload = async (tour: T, files: FileList | null) => {
    if (!files) return; setMsg('')
    for (const f of Array.from(files)) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024) { setMsg('Photos must be JPG, PNG or WebP, up to 5 MB.'); continue }
      const path = `${uid}/${tour.id}/${Date.now()}-${f.name.replace(/[^\w.-]/g, '_')}`
      const up = await supabase.storage.from('tour-photos').upload(path, f); if (up.error) { setMsg(up.error.message); continue }
      const url = supabase.storage.from('tour-photos').getPublicUrl(path).data.publicUrl
      const { error } = await supabase.from('tour_photos').insert({ tour_id: tour.id, url, sort_order: tour.tour_photos.length }); if (error) setMsg(error.message)
    }
    load()
  }
  const delPhoto = async (id: string) => { await supabase.from('tour_photos').delete().eq('id', id); load() }
  const block = async (id: string) => { if (!day) return; const { error } = await supabase.from('availability').upsert({ tour_id: id, day, is_available: false }, { onConflict: 'tour_id,day' }); setMsg(error?.message || ''); setDay(''); loadAvail(id) }
  const unblock = async (tid: string, id: string) => { await supabase.from('availability').delete().eq('id', id); loadAvail(tid) }
  const submit = async (id: string) => { const { error } = await supabase.from('tours').update({ status: 'pending' }).eq('id', id); setMsg(error?.message || 'Submitted for approval.'); load() }
  return <div className="panel"><h2>My tours</h2>{t.length === 0 && <p className="muted">No tours yet.</p>}
    {msg && <div className="notice" role="status">{msg}</div>}
    {t.map(x => <div key={x.id} style={{ borderTop: '1px solid var(--line)', padding: '.8rem 0' }}>
      <div className="row" style={{ justifyContent: 'space-between' }}><strong>{x.title}</strong><span className={`tag ${x.status === 'published' ? 'ok' : x.status === 'rejected' ? 'no' : 'warn'}`}>{x.status}</span>
        <button className="btn small ghost" onClick={() => toggle(x.id)} aria-expanded={open === x.id}>Photos and availability</button></div>
      {open === x.id && <div>
        <h3>Photos</h3><div className="row">{x.tour_photos.map(p => <div key={p.id}><img src={p.url} alt="" width={96} height={72} style={{ objectFit: 'cover', borderRadius: 8 }} /><br /><button className="btn small bad" onClick={() => delPhoto(p.id)}>Remove</button></div>)}</div>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => upload(x, e.target.files)} aria-label="Upload tour photos" />
        <h3>Dates you are not available</h3><div className="row"><input type="date" style={{ maxWidth: 200 }} value={day} onChange={e => setDay(e.target.value)} aria-label="Date to block" /><button className="btn small" onClick={() => block(x.id)}>Block date</button></div>
        <div>{blocked.map(b => <span key={b.id} className="tag no">{b.day} <button className="link" style={{ background: 'none', border: 0, cursor: 'pointer' }} aria-label={`Unblock ${b.day}`} onClick={() => unblock(x.id, b.id)}>×</button></span>)}</div>
        {(x.status === 'draft' || x.status === 'rejected') && <p><button className="btn small" onClick={() => submit(x.id)}>Submit for approval</button></p>}</div>}</div>)}</div>
}
