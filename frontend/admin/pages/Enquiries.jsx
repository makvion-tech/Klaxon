import { useState } from 'react'
import api from '../../src/utils/api'
import { useLoad, useDebounced, PageHeader, Alert, Badge, Empty, Loading, Pager, Modal, Confirm, formatDate } from '../ui'

const tone = { new: 'blue', read: 'grey', replied: 'green', archived: 'grey' }
const labels = { new: 'New', read: 'Read', replied: 'Replied', archived: 'Archived' }

export default function Enquiries() {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [notice, setNotice] = useState('')
  const q = useDebounced(search)
  const list = useLoad(() => api.get('/admin/enquiries', { params: { status, search: q, page } }).then(r => r.data), [status, q, page])

  async function setItemStatus(item, next) {
    const r = await api.patch(`/admin/enquiries/${item.id}`, { status: next })
    list.reload()
    return r.data.item
  }

  async function view(item) {
    setOpen(item)
    if (item.status === 'new') {
      try { setOpen(await setItemStatus(item, 'read')) } catch { /* viewing still works */ }
    }
  }

  const data = list.data
  return (
    <>
      <PageHeader title="Enquiries" />
      <Alert kind="ok">{notice}</Alert>
      <div className="adm-toolbar">
        <input type="search" placeholder="Search name, email, company or message" aria-label="Search enquiries" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        <select aria-label="Status" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All statuses</option>
          {Object.entries(labels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <Alert>{list.error}</Alert>
      {list.loading && !data ? <Loading /> : data && data.items.length === 0 ? (
        <Empty title={search || status ? 'No enquiries match your filters' : 'No enquiries yet'}>Messages and quote requests from the website will appear here.</Empty>
      ) : data && (
        <div className="adm-tablewrap">
          <table>
            <thead><tr><th>From</th><th>Type</th><th>Product</th><th>Received</th><th>Status</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {data.items.map(e => (
                <tr key={e.id} style={e.status === 'new' ? { fontWeight: 600 } : undefined}>
                  <td>{e.name}<small className="adm-muted" style={{ display: 'block', fontWeight: 400 }}>{[e.company, e.country].filter(Boolean).join(', ') || e.email}</small></td>
                  <td>{e.kind === 'quote' ? 'Quote request' : 'Enquiry'}</td>
                  <td>{e.product || '–'}</td>
                  <td style={{ fontWeight: 400 }}>{formatDate(e.createdAt)}</td>
                  <td><Badge tone={tone[e.status]}>{labels[e.status]}</Badge></td>
                  <td><div className="row-actions">
                    <button className="adm-btn-link" onClick={() => view(e)}>Open</button>
                    <button className="adm-btn-link danger" onClick={() => setToDelete(e)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}

      {open && (
        <Modal title={open.kind === 'quote' ? 'Quote request' : 'Enquiry'} wide onClose={() => setOpen(null)}>
          <dl className="adm-dl">
            <dt>Name</dt><dd>{open.name}</dd>
            <dt>Email</dt><dd><a href={`mailto:${open.email}`}>{open.email}</a></dd>
            {open.phone && <><dt>Phone</dt><dd>{open.phone}</dd></>}
            {open.company && <><dt>Company</dt><dd>{open.company}</dd></>}
            {open.country && <><dt>Country</dt><dd>{open.country}</dd></>}
            {open.product && <><dt>Product</dt><dd>{open.product}</dd></>}
            {open.quantity && <><dt>Quantity</dt><dd>{open.quantity}</dd></>}
            <dt>Received</dt><dd>{formatDate(open.createdAt)}</dd>
          </dl>
          <div className="adm-msg">{open.message}</div>
          <div className="adm-modal-foot" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <label>Status{' '}
              <select value={open.status} style={{ width: 'auto' }} onChange={async e => setOpen(await setItemStatus(open, e.target.value))}>
                {Object.entries(labels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <a className="adm-btn adm-btn-primary" href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your enquiry' + (open.product ? ` about ${open.product}` : ''))}`}
              onClick={() => open.status !== 'replied' && setItemStatus(open, 'replied').then(setOpen)}>Reply by email</a>
          </div>
        </Modal>
      )}
      {toDelete && (
        <Confirm title="Delete enquiry" onClose={() => setToDelete(null)}
          onConfirm={async () => { await api.delete(`/admin/enquiries/${toDelete.id}`); setToDelete(null); setNotice('Enquiry deleted.'); list.reload() }}>
          Delete the message from {toDelete.name}? This cannot be undone. To keep it without clutter, mark it Archived instead.
        </Confirm>
      )}
    </>
  )
}
