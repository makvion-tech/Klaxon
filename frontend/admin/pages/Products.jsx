import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../src/utils/api'
import { useAuth, useLoad, useDebounced, PageHeader, Alert, Badge, Empty, Loading, Pager, Confirm, can } from '../ui'

export default function Products() {
  const { user } = useAuth()
  const canEdit = can.editProducts(user.role)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState(null)
  const [notice, setNotice] = useState('')
  const q = useDebounced(search)

  const cats = useLoad(() => api.get('/admin/categories').then(r => r.data.categories), [])
  const list = useLoad(
    () => api.get('/admin/products', { params: { search: q, category, status, page } }).then(r => r.data),
    [q, category, status, page],
  )

  async function toggleFeatured(p) {
    const form = new FormData()
    form.append('name', p.name); form.append('categoryId', p.category.id)
    ;['description', 'origin', 'grade', 'purity', 'moisture', 'packaging', 'unit'].forEach(k => form.append(k, p[k] || ''))
    form.append('minOrder', p.minOrder || '')
    form.append('featured', String(!p.featured)); form.append('published', String(p.published)); form.append('available', String(p.available))
    try { await api.patch(`/admin/products/${p.id}`, form); list.reload() } catch { setNotice('Could not update that product.') }
  }

  const data = list.data

  return (
    <>
      <PageHeader title="Products">
        {canEdit && <Link className="adm-btn adm-btn-primary" to="/admin/products/new">Add product</Link>}
      </PageHeader>
      <Alert kind="ok">{notice}</Alert>
      <div className="adm-toolbar">
        <input type="search" placeholder="Search by name or origin" aria-label="Search products" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
        <select aria-label="Category" value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}>
          <option value="">All categories</option>
          {cats.data?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}>
          <option value="">All statuses</option>
          <option value="draft">Hidden (draft)</option>
        </select>
      </div>

      <Alert>{list.error}</Alert>
      {list.loading && !data ? <Loading /> : data && data.products.length === 0 ? (
        <Empty title={search || category || status ? 'No products match your filters' : 'No products yet'}>
          {canEdit && !search && !category && !status ? 'Add your first product to show it on the website.' : 'Try a different search.'}
        </Empty>
      ) : data && (
        <div className="adm-tablewrap">
          <table>
            <thead><tr><th>Product</th><th>Category</th><th>Origin</th><th>Status</th>{canEdit && <th aria-label="Actions" />}</tr></thead>
            <tbody>
              {data.products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="adm-namecell">
                      {p.image ? <img className="adm-thumb" src={p.image} alt="" /> : <div className="adm-thumb-empty" />}
                      <div>{canEdit ? <Link to={`/admin/products/${p.id}`}>{p.name}</Link> : p.name}<small>{p.grade}</small></div>
                    </div>
                  </td>
                  <td>{p.category.name}</td>
                  <td>{p.origin || '–'}</td>
                  <td>
                    <Badge tone={p.published ? 'green' : 'amber'}>{p.published ? 'Published' : 'Hidden'}</Badge>{' '}
                    {p.featured && <Badge tone="blue">Featured</Badge>}{' '}
                    {!p.available && <Badge tone="red">Unavailable</Badge>}
                  </td>
                  {canEdit && (
                    <td>
                      <div className="row-actions">
                        <button className="adm-btn-link" onClick={() => toggleFeatured(p)}>{p.featured ? 'Unfeature' : 'Feature'}</button>
                        <Link className="adm-btn-link" to={`/admin/products/${p.id}`}>Edit</Link>
                        <button className="adm-btn-link danger" onClick={() => setToDelete(p)}>Delete</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}

      {toDelete && (
        <Confirm title="Delete product" onClose={() => setToDelete(null)}
          onConfirm={async () => { await api.delete(`/admin/products/${toDelete.id}`); setToDelete(null); setNotice(`Deleted “${toDelete.name}”.`); list.reload() }}>
          Delete “{toDelete.name}”? It will be removed from the website and this cannot be undone.
        </Confirm>
      )}
    </>
  )
}
