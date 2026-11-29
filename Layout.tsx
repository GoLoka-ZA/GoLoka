import { Link, NavLink } from 'react-router-dom'
import { ReactNode, useEffect, useState } from 'react'
import { useAuth } from './authContext'
import { isConfigured, supabase } from './supabase'
export default function Layout({ children }: { children: ReactNode }) {
  const { session, profile, signOut } = useAuth()
  const [unread, setUnread] = useState(0)
  useEffect(() => { if (!session) return setUnread(0); const f = () => supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('is_read', false).then(({ count }) => setUnread(count || 0)); f(); const t = setInterval(f, 30000); return () => clearInterval(t) }, [session])
  return (<>
    <header className="top"><div className="wrap">
      <Link to="/" className="logo"><i />GoLoka</Link>
      <nav className="main" aria-label="Main">
        <NavLink to="/destinations">Destinations</NavLink><NavLink to="/tours">Experiences</NavLink><NavLink to="/guides">Guides</NavLink>
        {session ? <>
          <NavLink to="/dashboard">Dashboard</NavLink><NavLink to="/messages">Messages</NavLink><NavLink to="/favourites">Favourites</NavLink><NavLink to="/notifications" aria-label={`Notifications, ${unread} unread`}>Alerts{unread > 0 && ` (${unread})`}</NavLink>
          {profile?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          <button className="link" onClick={signOut}>Log out</button></> :
          <><NavLink to="/login">Log in</NavLink><Link className="btn small" to="/guide/register">Become a guide</Link></>}
      </nav></div></header>
    {!isConfigured && <div className="notice" role="status"><div className="wrap">Setup needed: add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. Until then, accounts and bookings are switched off.</div></div>}
    <main>{children}</main>
    <footer><div className="wrap">
      <p><strong style={{ color: '#fff' }}>GoLoka</strong> – Discover Local. Experience More.</p>
      <p><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link></p>
      <p style={{ fontSize: '.85rem' }}>Payments are not yet active. Booking requests are free to submit and are confirmed by the guide.</p>
    </div></footer></>)
}
