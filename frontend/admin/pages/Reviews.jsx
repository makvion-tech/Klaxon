import { useState } from 'react'
import api from '../../src/utils/api'
import { useLoad, useDebounced, PageHeader, Alert, Badge, Empty, Loading, Pager, Confirm, errorText, formatDate } from '../ui'

const tone = { pending: 'amber', approved: 'green', rejected: 'red' }
const labels = { pending: 'Waiting', approved: 'Approved', rejected: 'Rejected' }
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n)

export default function Reviews() {
  const [status, setStatus] = useState('pending')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState(null)
  const [error, setError] = useState('')
  const q = useDebounced(search)
  const list = useLoad(() => api.get('/admin/reviews', { params: { status, search: q, page } }).then(r => r.data), [status, q, page])

  async function setReview(item, next) {
    setError('')
    try { await api.patch(`/admin/reviews/${item.id}`, { status: next }); list.reload() } catch (e) { setError(errorText(e)) }
  }

  const data = list.data
  return (
    <>
      <PageHeader title="Reviews" />
      <p className="adm-muted">Reviews only appear on the website after you approve them.</p>
      <div className="adm-toolbar">
        <input type="search" placeholder="Search reviews" aria-label="Search reviews" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        <select aria-label="Status" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All reviews</option>
          {Object.entries(labels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <Alert>{error || list.error}</Alert>
      {list.loading && !data ? <Loading /> : data && data.items.length === 0 ? (
        <Empty title={status === 'pending' && !search ? 'Nothing waiting for approval' : 'No reviews found'} />
      ) : data && (
        <div className="adm-tablewrap">
          <table>
            <thead><tr><th>Reviewer</th><th>Product</th><th>Rating</th><th>Review</th><th>Status</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {data.items.map(v => (
                <tr key={v.id}>
                  <td>{v.name}<small className="adm-muted" style={{ display: 'block' }}>{[v.company, v.country].filter(Boolean).join(', ') || formatDate(v.createdAt)}</small></td>
                  <td>{v.product || '–'}</td>
                  <td><span className="adm-stars" aria-label={`${v.rating} out of 5`}>{stars(v.rating)}</span></td>
                  <td style={{ maxWidth: 420 }}>{v.comment}</td>
                  <td><Badge tone={tone[v.status]}>{labels[v.status]}</Badge></td>
                  <td><div className="row-actions">
                    {v.status !== 'approved' && <button className="adm-btn adm-btn-sm adm-btn-primary" onClick={() => setReview(v, 'approved')}>Approve</button>}
                    {v.status !== 'rejected' && <button className="adm-btn adm-btn-sm" onClick={() => setReview(v, 'rejected')}>Reject</button>}
                    <button className="adm-btn-link danger" onClick={() => setToDelete(v)}>Delete</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
      {toDelete && (
        <Confirm title="Delete review" onClose={() => setToDelete(null)}
          onConfirm={async () => { await api.delete(`/admin/reviews/${toDelete.id}`); setToDelete(null); list.reload() }}>
          Delete the review from {toDelete.name}? This cannot be undone.
        </Confirm>
      )}
    </>
  )
}
