import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom'
import api from '../src/utils/api'
import { AuthContext, Loading, roles, can } from './ui'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductForm from './pages/ProductForm'
import Categories from './pages/Categories'
import Enquiries from './pages/Enquiries'
import Reviews from './pages/Reviews'
import Team from './pages/Team'
import Account from './pages/Account'
import './admin.css'

export default function AdminApp() {
  const [user, setUser] = useState(undefined) // undefined = still checking
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/auth/me').then(r => setUser(r.data.user), () => navigate('/admin/login', { replace: true }))
  }, [navigate])

  async function signOut() {
    try { await api.post('/auth/logout') } catch { /* leaving anyway */ }
    navigate('/admin/login', { replace: true })
  }

  if (user === undefined) return <div className="adm" style={{ padding: 32 }}><Loading /></div>

  // First sign-in with a temporary password: nothing else is available until it is replaced.
  if (user.mustChangePassword) {
    return (
      <div className="adm adm-login">
        <div className="adm-login-card">
          <Account user={user} forced onChanged={setUser} onSignOut={signOut} />
        </div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, setUser, signOut }}>
      <Layout user={user} onSignOut={signOut} />
    </AuthContext.Provider>
  )
}

function Layout({ user, onSignOut }) {
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState({})
  const location = useLocation()

  useEffect(() => { setOpen(false) }, [location.pathname])
  useEffect(() => {
    api.get('/admin/stats').then(r => setCounts(r.data)).catch(() => {})
  }, [location.pathname])

  const link = (to, label, count, end) => (
    <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
      {label}{count > 0 && <span className="count">{count}</span>}
    </NavLink>
  )

  return (
    <div className="adm">
      <div className="adm-topbar">
        <strong>Dashboard</strong>
        <button onClick={() => setOpen(o => !o)} aria-expanded={open}>Menu</button>
      </div>
      <div className="adm-shell">
        {open && <div className="adm-scrim" onClick={() => setOpen(false)} />}
        <nav className={`adm-side${open ? ' open' : ''}`} aria-label="Dashboard">
          <div className="adm-brand">Website dashboard</div>
          {link('/admin', 'Overview', 0, true)}
          {can.products(user.role) && link('/admin/products', 'Products')}
          {can.products(user.role) && link('/admin/categories', 'Categories')}
          {can.inbox(user.role) && link('/admin/enquiries', 'Enquiries', counts.newEnquiries)}
          {can.inbox(user.role) && link('/admin/reviews', 'Reviews', counts.pendingReviews)}
          {can.team(user.role) && link('/admin/team', 'Team')}
          {link('/admin/account', 'My account')}
          <div className="adm-user">
            <b>{user.name}</b>
            <span>{roles[user.role].label}</span>
            <button className="adm-btn adm-btn-sm" onClick={onSignOut}>Sign out</button>
          </div>
        </nav>
        <main className="adm-main">
          <Routes>
            <Route index element={<Dashboard stats={counts} />} />
            <Route path="products" element={<Products />} />
            <Route path="products/new" element={can.editProducts(user.role) ? <ProductForm /> : <Navigate to="/admin/products" replace />} />
            <Route path="products/:id" element={can.editProducts(user.role) ? <ProductForm /> : <Navigate to="/admin/products" replace />} />
            <Route path="categories" element={<Categories />} />
            <Route path="enquiries" element={can.inbox(user.role) ? <Enquiries /> : <Navigate to="/admin" replace />} />
            <Route path="reviews" element={can.inbox(user.role) ? <Reviews /> : <Navigate to="/admin" replace />} />
            <Route path="team" element={can.team(user.role) ? <Team /> : <Navigate to="/admin" replace />} />
            <Route path="account" element={<Account user={user} />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}
