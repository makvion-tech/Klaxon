import { useState } from 'react'
import api from '../../src/utils/api'
import { PageHeader, Alert, Field, errorText, roles } from '../ui'

// Used in two places: the "My account" page, and the forced screen for temporary passwords.
export default function Account({ user, forced = false, onChanged, onSignOut }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError(''); setOk('')
    if (next !== again) { setError('The new passwords do not match.'); return }
    setBusy(true)
    try {
      const r = await api.post('/auth/change-password', { currentPassword: current, newPassword: next })
      setCurrent(''); setNext(''); setAgain('')
      if (forced) onChanged(r.data.user)
      else setOk('Your password was changed. Other devices were signed out.')
    } catch (err) { setError(errorText(err)) }
    setBusy(false)
  }

  const form = (
    <form onSubmit={submit}>
      {forced ? <><h1>Choose a new password</h1><p className="adm-muted">You signed in with a temporary password. Set your own to continue.</p></> : <h2 style={{ marginBottom: 12 }}>Change password</h2>}
      <Alert>{error}</Alert>
      <Alert kind="ok">{ok}</Alert>
      <Field label={forced ? 'Temporary password' : 'Current password'}><input type="password" value={current} onChange={e => setCurrent(e.target.value)} autoComplete="current-password" required /></Field>
      <Field label="New password" hint="At least 10 characters, with letters and numbers."><input type="password" value={next} onChange={e => setNext(e.target.value)} autoComplete="new-password" minLength={10} required /></Field>
      <Field label="Repeat new password"><input type="password" value={again} onChange={e => setAgain(e.target.value)} autoComplete="new-password" required /></Field>
      <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
      {forced && <button type="button" className="adm-btn" style={{ marginLeft: 8 }} onClick={onSignOut}>Sign out</button>}
    </form>
  )
  if (forced) return form

  return (
    <>
      <PageHeader title="My account" />
      <div className="adm-panel" style={{ maxWidth: 480 }}>
        <dl className="adm-dl">
          <dt>Name</dt><dd>{user.name}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Role</dt><dd>{roles[user.role].label}</dd>
        </dl>
      </div>
      <div className="adm-panel" style={{ maxWidth: 480 }}>{form}</div>
    </>
  )
}
