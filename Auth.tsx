import { useNavigate, Link } from 'react-router-dom'
import { useState, FormEvent } from 'react'
import { supabase, isConfigured } from './supabase'
export default function Auth({ mode }: { mode: 'login' | 'tourist' | 'guide' }) {
  const nav = useNavigate(); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [name, setName] = useState('')
  const [err, setErr] = useState(''); const [info, setInfo] = useState('')
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(''); setInfo('')
    if (!isConfigured) { setErr('The site is not connected to Supabase yet.'); return }
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw })
      error ? setErr(error.message) : nav('/dashboard')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password: pw, options: { data: { full_name: name, role: mode } } })
      if (error) setErr(error.message); else if (data.session) nav('/dashboard'); else setInfo('Check your email to confirm your account, then log in.')
    }
  }
  const title = mode === 'login' ? 'Log in' : mode === 'guide' ? 'Apply as a guide' : 'Create your account'
  return <form className="narrow panel" onSubmit={submit}><h2>{title}</h2>
    {mode !== 'login' && <><label htmlFor="nm">Full name</label><input id="nm" required value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></>}
    <label htmlFor="em">Email</label><input id="em" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
    <label htmlFor="pw">Password (8+ characters)</label><input id="pw" type="password" minLength={8} required value={pw} onChange={e => setPw(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
    <p><button className="btn">{title}</button></p>
    {err && <div className="notice error" role="alert">{err}</div>}{info && <div className="notice okmsg" role="status">{info}</div>}
    <p className="muted">{mode === 'login' ? <>New here? <Link to="/register">Create an account</Link> or <Link to="/guide/register">apply as a guide</Link>.</> : <>Already registered? <Link to="/login">Log in</Link>.</>}</p></form>
}
