import { useState } from 'react'
import api from '../../src/utils/api'
import { useAuth, useLoad, PageHeader, Alert, Field, Empty, Loading, Modal, Confirm, errorText, can } from '../ui'

export default function Categories() {
  const { user } = useAuth()
  const canEdit = can.editProducts(user.role)
  const list = useLoad(() => api.get('/admin/categories').then(r => r.data.categories), [])
  const [editing, setEditing] = useState(null) // {} for new, category object for edit
  const [toDelete, setToDelete] = useState(null)
  const [notice, setNotice] = useState('')

  return (
    <>
      <PageHeader title="Categories">
        {canEdit && <button className="adm-btn adm-btn-primary" onClick={() => setEditing({})}>Add category</button>}
      </PageHeader>
      <Alert kind="ok">{notice}</Alert>
      <Alert>{list.error}</Alert>
      {list.loading && !list.data ? <Loading /> : list.data?.length === 0 ? (
        <Empty title="No categories yet">Categories group your products, for example Sesame Seed or Cocoa Products.</Empty>
      ) : list.data && (
        <div className="adm-tablewrap">
          <table>
            <thead><tr><th>Name</th><th>Description</th><th className="num">Products</th>{canEdit && <th aria-label="Actions" />}</tr></thead>
            <tbody>
              {list.data.map(c => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td className="adm-muted">{c.description || '–'}</td>
                  <td className="num">{c.productCount}</td>
                  {canEdit && (
                    <td><div className="row-actions">
                      <button className="adm-btn-link" onClick={() => setEditing(c)}>Edit</button>
                      <button className="adm-btn-link danger" onClick={() => setToDelete(c)}>Delete</button>
                    </div></td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && <CategoryModal category={editing} onClose={() => setEditing(null)}
        onSaved={msg => { setEditing(null); setNotice(msg); list.reload() }} />}
      {toDelete && (
        <Confirm title="Delete category" onClose={() => setToDelete(null)}
          onConfirm={async () => { await api.delete(`/admin/categories/${toDelete.id}`); setToDelete(null); setNotice(`Deleted “${toDelete.name}”.`); list.reload() }}>
          Delete “{toDelete.name}”? You can only delete a category that has no products.
        </Confirm>
      )}
    </>
  )
}

function CategoryModal({ category, onClose, onSaved }) {
  const isNew = !category.id
  const [name, setName] = useState(category.name || '')
  const [description, setDescription] = useState(category.description || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      if (isNew) await api.post('/admin/categories', { name, description })
      else await api.patch(`/admin/categories/${category.id}`, { name, description })
      onSaved(isNew ? `Added “${name}”.` : `Saved “${name}”.`)
    } catch (err) { setError(errorText(err)); setBusy(false) }
  }

  return (
    <Modal title={isNew ? 'Add category' : 'Edit category'} onClose={onClose}>
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        <Field label="Name"><input type="text" value={name} onChange={e => setName(e.target.value)} maxLength={80} required autoFocus /></Field>
        <Field label="Description (optional)"><textarea value={description} onChange={e => setDescription(e.target.value)} maxLength={500} style={{ minHeight: 80 }} /></Field>
        <div className="adm-modal-foot">
          <button type="button" className="adm-btn" onClick={onClose}>Cancel</button>
          <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Saving…' : isNew ? 'Add category' : 'Save changes'}</button>
        </div>
      </form>
    </Modal>
  )
}
