import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../src/utils/api'
import { useLoad, PageHeader, Alert, Field, Loading, errorText } from '../ui'

const blank = { name: '', categoryId: '', description: '', origin: '', grade: '', purity: '', moisture: '', minOrder: '', packaging: '', unit: '', featured: false, published: true, available: true }

export default function ProductForm() {
  const { id } = useParams()
  const editing = !!id
  const navigate = useNavigate()
  const [form, setForm] = useState(blank)
  const [existingImage, setExistingImage] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [removeImage, setRemoveImage] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const cats = useLoad(() => api.get('/admin/categories').then(r => r.data.categories), [])
  const product = useLoad(() => (editing ? api.get(`/admin/products/${id}`).then(r => r.data.product) : Promise.resolve(null)), [id])

  useEffect(() => {
    const p = product.data
    if (!p) return
    setForm({
      name: p.name, categoryId: String(p.category.id), description: p.description, origin: p.origin, grade: p.grade,
      purity: p.purity, moisture: p.moisture, minOrder: p.minOrder, packaging: p.packaging, unit: p.unit,
      featured: p.featured, published: p.published, available: p.available,
    })
    setExistingImage(p.image)
  }, [product.data])

  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  function pickFile(e) {
    const f = e.target.files[0]
    if (!f) return
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setError('Image must be a JPG, PNG or WebP file.'); e.target.value = ''; return }
    if (f.size > 5 * 1024 * 1024) { setError('Image must be 5 MB or smaller.'); e.target.value = ''; return }
    setError(''); setFile(f); setRemoveImage(false)
  }

  async function submit(e) {
    e.preventDefault()
    if (!form.categoryId) { setError('Choose a category.'); return }
    setBusy(true); setError('')
    const data = new FormData()
    Object.entries(form).forEach(([k, v]) => data.append(k, typeof v === 'boolean' ? String(v) : v))
    if (file) data.append('image', file)
    if (removeImage) data.append('removeImage', 'true')
    try {
      if (editing) await api.patch(`/admin/products/${id}`, data)
      else await api.post('/admin/products', data)
      navigate('/admin/products')
    } catch (err) {
      setError(errorText(err)); setBusy(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (editing && product.loading) return <Loading />
  if (editing && product.error) return <><PageHeader title="Edit product" /><Alert>{product.error}</Alert><Link to="/admin/products">Back to products</Link></>

  const shown = preview || (!removeImage && existingImage)

  return (
    <>
      <PageHeader title={editing ? 'Edit product' : 'Add product'}>
        <Link className="adm-btn" to="/admin/products">Cancel</Link>
      </PageHeader>
      <form onSubmit={submit} className="adm-panel" style={{ maxWidth: 820 }}>
        <Alert>{error}</Alert>
        {cats.data?.length === 0 && <Alert>You need a category first. <Link to="/admin/categories">Create one</Link>.</Alert>}

        <div className="adm-grid2">
          <Field label="Product name"><input type="text" value={form.name} onChange={set('name')} maxLength={150} required /></Field>
          <Field label="Category">
            <select value={form.categoryId} onChange={set('categoryId')} required>
              <option value="">Choose a category</option>
              {cats.data?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Description"><textarea value={form.description} onChange={set('description')} maxLength={5000} /></Field>

        <div className="adm-grid3">
          <Field label="Origin"><input type="text" value={form.origin} onChange={set('origin')} placeholder="e.g. Nigeria" /></Field>
          <Field label="Grade"><input type="text" value={form.grade} onChange={set('grade')} /></Field>
          <Field label="Packaging"><input type="text" value={form.packaging} onChange={set('packaging')} placeholder="e.g. 50 kg PP bags" /></Field>
          <Field label="Purity"><input type="text" value={form.purity} onChange={set('purity')} placeholder="e.g. 99%" /></Field>
          <Field label="Moisture"><input type="text" value={form.moisture} onChange={set('moisture')} placeholder="e.g. 6% max" /></Field>
          <Field label="Unit"><input type="text" value={form.unit} onChange={set('unit')} placeholder="e.g. metric ton" /></Field>
        </div>
        <Field label="Minimum order"><input type="text" value={form.minOrder} onChange={set('minOrder')} placeholder="e.g. 1 x 20ft container" /></Field>

        <Field label="Product image" hint="JPG, PNG or WebP, up to 5 MB.">
          {shown && (
            <div className="adm-imgprev">
              <img src={shown} alt="Product preview" />
              {!file && <button type="button" className="adm-btn adm-btn-sm" onClick={() => setRemoveImage(true)}>Remove image</button>}
            </div>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFile} />
        </Field>

        <label className="adm-check"><input type="checkbox" checked={form.published} onChange={set('published')} /> Show on the website</label>
        <label className="adm-check"><input type="checkbox" checked={form.available} onChange={set('available')} /> In stock (untick to show “Unavailable” on the website)</label>
        <label className="adm-check"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Feature on the home page</label>

        <div className="adm-actions" style={{ marginTop: 16 }}>
          <button className="adm-btn adm-btn-primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add product'}</button>
          <Link className="adm-btn" to="/admin/products">Cancel</Link>
        </div>
      </form>
    </>
  )
}
