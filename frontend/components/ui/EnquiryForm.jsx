import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Send, Paperclip } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../src/utils/api'
import { productNames, incoterms, whatsappLink } from '../content'

const inputClass =
    'w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm text-forest-950 ' +
    'focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-transparent'
const labelClass = 'block font-body text-sm font-semibold text-forest-900 mb-1.5'
const MAX_FILE_MB = 5

const emptyForm = {
    name: '', company: '', country: '', email: '', phone: '', product: '',
    quantity: '', specifications: '', port: '', incoterm: '', message: '',
    marketingConsent: false,
    website: '', // honeypot: real visitors never see or fill this
}

// Use productId and productName on a product page, and leave them out on the Contact page.
export default function EnquiryForm({ productId, productName }) {
    const uid = useId()
    const [form, setForm] = useState(emptyForm)
    const [file, setFile] = useState(null)
    const [fileKey, setFileKey] = useState(0)
    const [loading, setLoading] = useState(false)

    const id = name => `${uid}-${name}`
    const set = e => {
        const { name, value, type, checked } = e.target
        setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
    }

    const pickFile = e => {
        const f = e.target.files?.[0]
        if (f && f.size > MAX_FILE_MB * 1024 * 1024) {
            toast.error(`File is too large. The limit is ${MAX_FILE_MB} MB.`)
            setFileKey(k => k + 1)
            return
        }
        setFile(f || null)
    }

    const handleSubmit = async e => {
        e.preventDefault()
        if (form.website) return // bot: do nothing
        setLoading(true)
        try {
            const { website, ...fields } = form
            const data = { ...fields, product: productName || form.product }
            if (productId) data.productId = productId

            let body = data
            if (file) {
                body = new FormData()
                Object.entries(data).forEach(([k, v]) => body.append(k, v))
                body.append('attachment', file)
            }
            await api.post('/inquiries', body, file ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
            toast.success('Your enquiry has been sent.')
            setForm(emptyForm)
            setFile(null)
            setFileKey(k => k + 1)
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const text = (name, label, extra = {}) => (
        <div className={extra.wide ? 'sm:col-span-2' : ''}>
            <label htmlFor={id(name)} className={labelClass}>{label}</label>
            <input
                id={id(name)} name={name} type={extra.type || 'text'} value={form[name]} onChange={set}
                autoComplete={extra.autoComplete} required={extra.required} placeholder={extra.placeholder}
                className={inputClass}
            />
        </div>
    )

    return (
        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-5">
            {text('name', 'Full Name *', { required: true, autoComplete: 'name' })}
            {text('company', 'Company Name', { autoComplete: 'organization' })}
            {text('email', 'Business Email *', { type: 'email', required: true, autoComplete: 'email' })}
            {text('phone', 'WhatsApp or Telephone', { type: 'tel', autoComplete: 'tel' })}
            {text('country', 'Country *', { required: true, autoComplete: 'country-name' })}

            <div>
                <label htmlFor={id('product')} className={labelClass}>Product of Interest *</label>
                {productName ? (
                    <input id={id('product')} value={productName} readOnly className={`${inputClass} bg-gray-50`} />
                ) : (
                    <select id={id('product')} name="product" value={form.product} onChange={set} required className={inputClass}>
                        <option value="">Select a product</option>
                        {productNames.map(p => <option key={p} value={p}>{p}</option>)}
                        <option value="Other">Other</option>
                    </select>
                )}
            </div>

            {text('quantity', 'Required Quantity', { placeholder: 'e.g. 50 MT per month' })}
            {text('port', 'Destination Port', { placeholder: 'e.g. Hamburg' })}

            <div>
                <label htmlFor={id('incoterm')} className={labelClass}>Preferred Incoterm</label>
                <select id={id('incoterm')} name="incoterm" value={form.incoterm} onChange={set} className={inputClass}>
                    <option value="">Not sure yet</option>
                    {incoterms.map(t => <option key={t.code} value={t.code}>{t.code} – {t.name}</option>)}
                </select>
            </div>

            <div>
                <label htmlFor={id('file')} className={labelClass}>Attach Specification or RFQ</label>
                <label htmlFor={id('file')} className={`${inputClass} flex items-center gap-2 cursor-pointer text-gray-600`}>
                    <Paperclip className="w-4 h-4 shrink-0" />
                    <span className="truncate">{file ? file.name : `PDF, Word or Excel, up to ${MAX_FILE_MB} MB`}</span>
                </label>
                <input
                    key={fileKey} id={id('file')} type="file" onChange={pickFile}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.csv" className="sr-only"
                />
            </div>

            <div className="sm:col-span-2">
                <label htmlFor={id('specifications')} className={labelClass}>Product Specifications</label>
                <textarea
                    id={id('specifications')} name="specifications" rows={3} value={form.specifications} onChange={set}
                    placeholder="Grade, moisture, purity, packaging and any other requirements" className={inputClass}
                />
            </div>

            <div className="sm:col-span-2">
                <label htmlFor={id('message')} className={labelClass}>Additional Comments</label>
                <textarea id={id('message')} name="message" rows={4} value={form.message} onChange={set} className={inputClass} />
            </div>

            {/* Honeypot */}
            <div className="hidden" aria-hidden="true">
                <label htmlFor={id('website')}>Website</label>
                <input id={id('website')} name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set} />
            </div>

            <label className="sm:col-span-2 flex items-start gap-3 font-body text-sm text-gray-700">
                <input
                    type="checkbox" name="marketingConsent" checked={form.marketingConsent} onChange={set}
                    className="mt-1 w-4 h-4 accent-forest-900"
                />
                <span>Optional: I would like to receive occasional updates from Klaxon Ford Resources. You can withdraw this at any time.</span>
            </label>

            <p className="sm:col-span-2 font-body text-xs text-gray-600">
                We use your details to respond to your enquiry. Sending this form does not subscribe you to marketing.
                See our <Link to="/privacy-policy" className="underline text-forest-900">Privacy Policy</Link>.
            </p>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
                <button
                    type="submit" disabled={loading}
                    className="inline-flex items-center gap-2 bg-forest-900 text-white px-7 py-3.5 rounded-full font-body font-semibold hover:bg-forest-800 transition-colors disabled:opacity-50"
                >
                    <Send className="w-4 h-4" />
                    {loading ? 'Sending...' : 'Send Enquiry'}
                </button>
                <a
                    href={whatsappLink(productName ? `Hello, I would like a quote for ${productName}.` : undefined)}
                    target="_blank" rel="noopener noreferrer"
                    className="font-body font-semibold text-forest-900 underline underline-offset-4"
                >
                    Or enquire on WhatsApp
                </a>
            </div>
        </form>
    )
}