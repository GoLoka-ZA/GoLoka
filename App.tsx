import { Routes, Route, Navigate } from 'react-router-dom'
import { ReactNode } from 'react'
import { useAuth } from './authContext'
import Layout from './Layout'
import Home from './Home'
import { Destinations, DestinationDetail } from './Destinations'
import Tours from './Tours'
import TourDetail from './TourDetail'
import Guides, { GuideDetail } from './Guides'
import Favourites from './Favourites'
import Notifications from './Notifications'
import Messages from './Messages'
import Auth from './Auth'
import Dashboard from './Dashboard'
import Admin from './Admin'
import { About, Contact, FAQ, Terms, Privacy } from './Static'

function Protected({ role, children }: { role?: 'admin' | 'guide'; children: ReactNode }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <div className="wrap section">Loading…</div>
  if (!session) return <Navigate to="/login" replace />
  if (role && profile?.role !== role) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/destinations" element={<Destinations />} />
        <Route path="/destinations/:slug" element={<DestinationDetail />} />
        <Route path="/guides" element={<Guides />} />
        <Route path="/guides/:id" element={<GuideDetail />} />
        <Route path="/favourites" element={<Protected><Favourites /></Protected>} />
        <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
        <Route path="/messages" element={<Protected><Messages /></Protected>} />
        <Route path="/tours" element={<Tours />} />
        <Route path="/tours/:id" element={<TourDetail />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="tourist" />} />
        <Route path="/guide/register" element={<Auth mode="guide" />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<div className="wrap section"><h2>Page not found</h2></div>} />
      </Routes>
    </Layout>
  )
}
