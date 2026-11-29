import { useEffect, useState } from 'react'
import { supabase } from './supabase'
type N = { id: string; title: string; body: string | null; is_read: boolean; created_at: string }
export default function Notifications() {
  const [n, setN] = useState<N[]>([])
  useEffect(() => { supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50).then(({ data }) => setN(data || [])) }, [])
  const readAll = async () => { await supabase.from('notifications').update({ is_read: true }).eq('is_read', false); setN(n.map(x => ({ ...x, is_read: true }))) }
  return <div className="wrap section" style={{ maxWidth: 720 }}><div className="row" style={{ justifyContent: 'space-between' }}><h1 style={{ fontSize: '2.2rem' }}>Notifications</h1><button className="btn small ghost" onClick={readAll}>Mark all read</button></div>
    {n.length === 0 && <p className="muted">No notifications yet.</p>}
    {n.map(x => <div key={x.id} className="panel" style={{ borderLeft: x.is_read ? undefined : '4px solid var(--gold)' }}><strong>{x.title}</strong><p style={{ margin: 0 }}>{x.body}</p><small className="muted">{new Date(x.created_at).toLocaleString()}</small></div>)}</div>
}
