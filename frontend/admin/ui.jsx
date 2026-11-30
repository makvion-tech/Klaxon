// Shared building blocks for the dashboard
import { createContext, useContext, useEffect, useRef, useState } from 'react'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export const errorText = err => err?.response?.data?.message || 'Could not reach the server. Check your connection and try again.'

export const formatDate = v => {
  if (!v) return 'Never'
  const d = new Date(String(v).replace(' ', 'T') + (String(v).includes('Z') || String(v).includes('+') ? '' : 'Z'))
  return d.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
}

export const roles = {
  admin: { label: 'Admin', about: 'Full access, including managing the team' },
  editor: { label: 'Content editor', about: 'Products, categories and images' },
  support: { label: 'Support', about: 'Customer enquiries and reviews' },
}

// What each role can open. The server enforces the same rules.
export const can = {
  products: r => ['admin', 'editor', 'support'].includes(r),
  editProducts: r => ['admin', 'editor'].includes(r),
  inbox: r => ['admin', 'support'].includes(r),
  team: r => r === 'admin',
}

export function Alert({ kind = 'error', children }) {
  if (!children) return null
  return <div className={`adm-alert adm-alert-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>
}

export function Field({ label, hint, children }) {
  return (
    <label className="adm-field">
      <span className="adm-label">{label}</span>
      {children}
      {hint && <span className="adm-hint">{hint}</span>}
    </label>
  )
}

export function Badge({ tone = 'grey', children }) {
  return <span className={`adm-badge adm-badge-${tone}`}>{children}</span>
}

export function PageHeader({ title, children }) {
  return (
    <div className="adm-pagehead">
      <h1>{title}</h1>
      <div className="adm-actions">{children}</div>
    </div>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="adm-empty">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  )
}

export function Loading({ children = 'Loading…' }) {
  return <p className="adm-muted" role="status">{children}</p>
}

export function Pager({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <div className="adm-pager">
      <button className="adm-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="adm-muted">Page {page} of {pages}</span>
      <button className="adm-btn" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  )
}

// Modal dialog using the native <dialog> element (focus trap and Esc come built in)
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog ref={ref} className={`adm-modal${wide ? ' adm-modal-wide' : ''}`} onClose={onClose} onClick={e => e.target === ref.current && onClose()}>
      <div className="adm-modal-body">
        <div className="adm-modal-head">
          <h2>{title}</h2>
          <button type="button" className="adm-iconbtn" onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function Confirm({ title, children, confirmLabel = 'Delete', onConfirm, onClose, danger = true }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function go() {
    setBusy(true); setError('')
    try { await onConfirm() } catch (e) { setError(errorText(e)); setBusy(false) }
  }
  return (
    <Modal title={title} onClose={onClose}>
      <p>{children}</p>
      <Alert>{error}</Alert>
      <div className="adm-modal-foot">
        <button className="adm-btn" onClick={onClose} disabled={busy}>Cancel</button>
        <button className={`adm-btn ${danger ? 'adm-btn-danger' : 'adm-btn-primary'}`} onClick={go} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}

// Loads data and reloads when deps change. Returns { data, error, loading, reload }.
export function useLoad(fn, deps) {
  const [state, setState] = useState({ data: null, error: '', loading: true })
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    setState(s => ({ ...s, loading: true, error: '' }))
    fn().then(
      data => live && setState({ data, error: '', loading: false }),
      err => live && setState({ data: null, error: errorText(err), loading: false }),
    )
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return { ...state, reload: () => setTick(t => t + 1) }
}
