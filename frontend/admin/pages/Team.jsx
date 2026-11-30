import { useState } from 'react'
import api from '../../src/utils/api'
import { useAuth, useLoad, PageHeader, Alert, Field, Badge, Loading, Modal, Confirm, errorText, formatDate, roles } from '../ui'

// Generates a readable temporary password that meets the rules (10+ characters, letters and numbers)
function tempPassword() {
  const letters = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ'
  const digits = '23456789'
  const pick = s => s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length]
  return Array.from({ length: 10 }, () => pick(letters)).join('') + pick(digits) + pick(digits) + pick(digits)
}

export default function Team() {
  const { user: me } = useAuth()
  const list = useLoad(() => api.get('/admin/users').then(r => r.data.users), [])
  const [adding, setAdding] = useState(false)
  const [resetting, setResetting] = useState(null)
  const [toRemove, setToRemove] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function change(u, body, message) {
    setError(''); setNotice('')
    try { await api.patch(`/admin/users/${u.id}`, body); setNotice(message); list.reload() }
    catch (e) { setError(errorText(e)); list.reload() }
  }

  return (
    <>
      <PageHeader title="Team">
        <button className="adm-btn adm-btn-primary" onClick={() => setAdding(true)}>Add team member</button>
      </PageHeader>
      <div className="adm-panel">
        <strong>What each role can do</strong>
        <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
          {Object.values(roles).map(r => <li key={r.label}><b>{r.label}:</b> {r.about}</li>)}
        </ul>
      </div>
      <Alert kind="ok">{notice}</Alert>
      <Alert>{error || list.error}</Alert>
      {list.loading && !list.data ? <Loading /> : list.data && (
        <div className="adm-tablewrap">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Last sign-in</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {list.data.map(u => {
                const self = u.id === me.id
                return (
                  <tr key={u.id}>
                    <td>{u.name}{self && <> <Badge tone="blue">You</Badge></>}<small className="adm-muted" style={{ display: 'block' }}>{u.email}</small></td>
                    <td>
                      <select aria-label={`Role for ${u.name}`} value={u.role} disabled={self} style={{ width: 'auto' }}
                        onChange={e => change(u, { role: e.target.value }, `${u.name} is now ${roles[e.target.value].label}.`)}>
                        {Object.entries(roles).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <Badge tone={u.active ? 'green' : 'red'}>{u.active ? 'Active' : 'Deactivated'}</Badge>{' '}
                      {u.mustChangePassword && <Badge tone="amber">Has not set a password</Badge>}
                    </td>
                    <td>{formatDate(u.lastLoginAt)}</td>
                    <td>
                      {!self && (
                        <div className="row-actions">
                          <button className="adm-btn-link" onClick={() => change(u, { active: !u.active }, u.active ? `${u.name} was deactivated and signed out.` : `${u.name} can sign in again.`)}>
                            {u.active ? 'Deactivate' : 'Reactivate'}
                          </button>
                          <button className="adm-btn-link" onClick={() => setResetting(u)}>Reset password</button>
                          <button className="adm-btn-link danger" onClick={() => setToRemove(u)}>Remove</button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {adding && <AddModal onClose={() => setAdding(false)} onDone={msg => { setAdding(false); setNotice(msg); list.reload() }} />}
      {resetting && <ResetModal user={resetting} onClose={() => setResetting(null)} onDone={msg => { setResetting(null); setNotice(msg); list.reload() }} />}
      {toRemove && (
        <Confirm title="Remove team member" confirmLabel="Remove" onClose={() => setToRemove(null)}
          onConfirm={async () => { await api.delete(`/admin/users/${toRemove.id}`); setToRemove(null); setNotice(`${toRemove.name} was removed.`); list.reload() }}>
          Remove {toRemove.name} ({toRemove.email})? Their account is deleted and they are signed out immediately. To keep the account but stop access, use Deactivate instead.
        </Confirm>
      )}
    </>
  )
}

function Credentials({ password }) {
  return <p className="adm-hint">Share this temporary password with them privately. They will be asked to choose their own when they first sign in: <code>{password}</code></p>
}

function AddModal({ onClose, onDone }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'editor', password: tempPassword() })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState(null)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try { await api.post('/admin/users', form); setCreated(form) }
    catch (err) { setError(errorText(err)); setBusy(false) }
  }

  if (created) {
    return (
      <Modal title="Team member added" onClose={() => onDone(`${created.name} was added as ${roles[created.role].label}.`)}>
        <p><b>{created.name}</b> can now sign in at /admin/login with <b>{created.email}</b>.</p>
        <Credentials password={created.password} />
        <div className="adm-modal-foot"><button className="adm-btn adm-btn-primary" onClick={() => onDone(`${created.name} was added as ${roles[created.role].label}.`)}>Done</button></div>
      </Modal>
    )
  }
  return (
    <Modal title="Add team member" onClose={onClose}>
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        <Field label="Full name"><input type="text" value={form.name} onChange={set('name')} maxLength={100} required autoFocus /></Field>
        <Field label="Email"><input type="email" value={form.email} onChange={set('email')} required /></Field>
        <Field label="Role" hint={roles[form.role].about}>
          <select value={form.role} onChange={set('role')}>
            {Object.entries(roles).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
          </select>
        </Field>
        <Field label="Temporary password" hint="They must replace it the first time they sign in.">
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" value={form.password} onChange={set('password')} required minLength={10} />
            <button type="button" className="adm-btn" onClick={() => setForm(f => ({ ...f, password: tempPassword() }))}>Generate</button>
          </div>
        </Field>
        <div className="adm-modal-foot">
          <button type="button" className="adm-btn" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Adding…' : 'Add team member'}</button>
        </div>
      </form>
    </Modal>
  )
}

function ResetModal({ user, onClose, onDone }) {
  const [password, setPassword] = useState(tempPassword())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try { await api.post(`/admin/users/${user.id}/reset-password`, { password }); setDone(true) }
    catch (err) { setError(errorText(err)); setBusy(false) }
  }

  if (done) {
    return (
      <Modal title="Password reset" onClose={() => onDone(`Password reset for ${user.name}.`)}>
        <p>{user.name} has been signed out everywhere and must choose a new password at their next sign-in.</p>
        <Credentials password={password} />
        <div className="adm-modal-foot"><button className="adm-btn adm-btn-primary" onClick={() => onDone(`Password reset for ${user.name}.`)}>Done</button></div>
      </Modal>
    )
  }
  return (
    <Modal title={`Reset password for ${user.name}`} onClose={onClose}>
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        <Field label="New temporary password" hint="At least 10 characters with letters and numbers.">
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" value={password} onChange={e => setPassword(e.target.value)} required minLength={10} />
            <button type="button" className="adm-btn" onClick={() => setPassword(tempPassword())}>Generate</button>
          </div>
        </Field>
        <div className="adm-modal-foot">
          <button type="button" className="adm-btn" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Resetting…' : 'Reset password'}</button>
        </div>
      </form>
    </Modal>
  )
}
