import { useEffect, useState, useCallback, FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from './supabase'
import { useAuth } from './authContext'
type M = { id: string; tourist_id: string; guide_id: string; sender_id: string; body: string; created_at: string }
export default function Messages() {
  const { session } = useAuth(); const me = session!.user.id; const [sp] = useSearchParams()
  const [msgs, setMsgs] = useState<M[]>([]); const [names, setNames] = useState<Record<string, string>>({}); const [active, setActive] = useState(sp.get('to') || '')
  const [body, setBody] = useState(''); const [err, setErr] = useState('')
  const load = useCallback(async () => {
    const { data } = await supabase.from('messages').select('*').order('created_at'); const m = (data as M[]) || []; setMsgs(m)
    const ids = [...new Set([...m.map(x => (x.tourist_id === me ? x.guide_id : x.tourist_id)), ...(sp.get('to') ? [sp.get('to')!] : [])])]
    if (ids.length) { const { data: p } = await supabase.from('profiles').select('id,full_name').in('id', ids); setNames(Object.fromEntries((p || []).map(x => [x.id, x.full_name || 'Member']))) }
  }, [me, sp])
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [load])
  const threads = [...new Set([...msgs.map(x => (x.tourist_id === me ? x.guide_id : x.tourist_id)), ...(sp.get('to') ? [sp.get('to')!] : [])])]
  const shown = msgs.filter(x => x.tourist_id === active || x.guide_id === active)
  const send = async (e: FormEvent) => { e.preventDefault(); setErr(''); const { error } = await supabase.rpc('send_message', { p_other: active, p_body: body }); if (error) setErr(error.message); else { setBody(''); load() } }
  return <div className="wrap section"><h1 style={{ fontSize: '2.2rem' }}>Messages</h1>
    <p className="notice">Keep chats on GoLoka. Do not share phone numbers or pay outside the platform.</p>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', alignItems: 'start' }}>
      <div className="panel"><h3>Conversations</h3>{threads.length === 0 && <p className="muted">None yet. Open a tour and tap Message guide.</p>}
        {threads.map(t => <p key={t}><button className={`btn small ${active === t ? '' : 'ghost'}`} onClick={() => setActive(t)}>{names[t] || 'Member'}</button></p>)}</div>
      <div className="panel" style={{ gridColumn: 'span 2' }}>{active ? <>
        <div style={{ maxHeight: 360, overflowY: 'auto' }} aria-live="polite">{shown.map(x => <p key={x.id} style={{ textAlign: x.sender_id === me ? 'right' : 'left' }}>
          <span className="tag" style={{ background: x.sender_id === me ? '#DDF3EE' : 'var(--mist)', padding: '.5rem .8rem', borderRadius: 12 }}>{x.body}</span></p>)}</div>
        <form onSubmit={send} className="row"><input aria-label="Message" value={body} onChange={e => setBody(e.target.value)} maxLength={2000} required style={{ flex: 1 }} /><button className="btn">Send</button></form>
        {err && <div className="notice error" role="alert">{err}</div>}</> : <p className="muted">Choose a conversation.</p>}</div></div></div>
}
