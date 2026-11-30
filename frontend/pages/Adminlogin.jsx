import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../src/utils/api'
import { Alert, Field, errorText } from '../admin/ui'
import '../admin/admin.css'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Already signed in? Go straight to the dashboard.
  useEffect(() => {
    api.get('/auth/me').then(() => navigate('/admin', { replace: true })).catch(() => {})
  }, [navigate])

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      await api.post('/auth/login', { email, password })
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  return (
    <div className="adm adm-login">
      <form className="adm-login-card" onSubmit={submit}>
        <h1>Sign in</h1>
        <p className="adm-muted">Staff access to the website dashboard.</p>
        <Alert>{error}</Alert>
        <Field label="Email">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required autoFocus />
        </Field>
        <Field label="Password">
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required />
        </Field>
        <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  )
}
