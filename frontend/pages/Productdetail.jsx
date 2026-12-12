import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, MapPin, Package, Send, CheckCircle, FileText, Download } from 'lucide-react'

import { StarRating } from '../components/ui/ProductCard'
import { PageLoader } from '../components/ui/Skeleton'
import api from '../src/utils/api'
import toast from 'react-hot-toast'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import { company } from '../components/company'

// Shea butter files, previously on the Quality Assurance page.
// Files live in /public, so these paths are served from the site root.
const sheaPhotos = [
    { url: '/images/products/shea-butter-jars.jpg', alt: 'Packed jars of Klaxon organic shea butter' },
    { url: '/images/products/shea-butter-texture-1.jpg', alt: 'Close-up of shea butter texture' },
    { url: '/images/products/shea-butter-texture-2.jpg', alt: 'Close-up of shea butter surface' },
    { url: '/images/products/shea-butter-texture-3.jpg', alt: 'Shea butter in container' },
]

const sheaDocuments = [
    { title: 'Safety Data Sheet: Shea Butter', url: '/docs/shea-butter-safety-data-sheet.pdf' },
    { title: 'Production Flow Chart: Shea Butter', url: '/docs/shea-butter-production-flow.pdf' },
    { title: 'Shea Butter Product Flyer', url: '/docs/shea-butter-flyer.jpg' },
]

const specs = [
    { key: 'origin', label: 'Origin' },
    { key: 'grade', label: 'Grade' },
    { key: 'purity', label: 'Purity' },
    { key: 'moisture', label: 'Moisture' },
    { key: 'minOrder', label: 'Min. Order' },
    { key: 'packaging', label: 'Packaging' },
    { key: 'unit', label: 'Unit' },
]

// Shea butter has two grades, so it gets one specification table for each.
const sheaSpecKeys = ['origin', 'grade', 'minOrder', 'packaging', 'unit']
const sheaShared = { origin: 'Nigeria', minOrder: '1 ton', packaging: '25 kg – 50 kg', unit: 'Metric' }
const sheaSpecTables = [
    { title: 'Product Specifications: Unrefined', values: { ...sheaShared, grade: 'Unrefined Shea Butter, Grade A' } },
    { title: 'Product Specifications: Refined', values: { ...sheaShared, grade: 'Refined N-RBD' } },
]

// The two kinds of request the form handles. Each one shows different fields.
const REQUEST_TYPES = {
    quote: {
        tab: 'Request a Quote',
        heading: 'Request a Quote',
        label: 'Quote request',
        button: 'Send Enquiry',
        success: 'Your quote request has been sent.',
        messageLabel: 'Message *',
        messageRequired: true,
        placeholder: 'Describe your requirements, delivery terms and any documents needed...',
        countryLabel: 'Country *',
        countryRequired: true,
        showQuantity: true,
        showBatch: false,
    },
    coa: {
        tab: 'Request Certificate of Analysis',
        heading: 'Request a Certificate of Analysis',
        label: 'Certificate of Analysis request',
        button: 'Request Certificate',
        success: 'Your request has been sent. We will email the Certificate of Analysis as a PDF.',
        messageLabel: 'Notes (optional)',
        messageRequired: false,
        placeholder: 'Anything we should know, such as the destination market or who needs the certificate...',
        countryLabel: 'Destination Country',
        countryRequired: false,
        showQuantity: false,
        showBatch: true,
    },
}

const emptyInquiry = { name: '', email: '', company: '', country: '', quantity: '', batch: '', message: '' }

const inputClass =
    'w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-forest-800'
const labelClass = 'block font-body text-sm font-semibold text-forest-900 mb-1.5'
const certCard =
    'flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'

export default function ProductDetail() {
    const { slug } = useParams()
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeImage, setActiveImage] = useState(0)
    const [feedbackForm, setFeedbackForm] = useState({ name: '', email: '', rating: 5, comment: '' })
    const [submitting, setSubmitting] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [requestType, setRequestType] = useState('quote')
    const [inquiryForm, setInquiryForm] = useState(emptyInquiry)
    const [sendingInquiry, setSendingInquiry] = useState(false)

    useEffect(() => {
        setLoading(true)
        setProduct(null)
        setSubmitted(false)
        setActiveImage(0)
        setRequestType('quote')
        api.get(`/products/${slug}`)
            .then(res => setProduct(res.data.data))
            .catch(() => toast.error('Product not found'))
            .finally(() => setLoading(false))
    }, [slug])

    const submitFeedback = async (e) => {
        e.preventDefault()
        if (!feedbackForm.comment.trim()) return toast.error('Please add a comment')
        setSubmitting(true)
        try {
            await api.post('/feedback', { ...feedbackForm, productId: product.id })
            setSubmitted(true)
            toast.success('Feedback submitted! It will be reviewed shortly.')
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit feedback')
        } finally {
            setSubmitting(false)
        }
    }

    const submitInquiry = async (e) => {
        e.preventDefault()
        const type = REQUEST_TYPES[requestType]
        setSendingInquiry(true)
        try {
            // Only send the fields that belong to the chosen form.
            // The batch number travels inside the message, so no backend change is needed.
            const parts = []
            if (type.showBatch && inquiryForm.batch.trim()) parts.push(`Batch: ${inquiryForm.batch.trim()}`)
            if (inquiryForm.message.trim()) parts.push(inquiryForm.message.trim())
            const body = parts.join('. ')
            const message = body ? `[${type.label}] ${body}` : `[${type.label}]`

            await api.post('/inquiries', {
                name: inquiryForm.name,
                email: inquiryForm.email,
                company: inquiryForm.company,
                country: inquiryForm.country,
                quantity: type.showQuantity ? inquiryForm.quantity : '',
                message,
                requestType,
                productId: product.id,
            })
            toast.success(type.success)
            setInquiryForm(emptyInquiry)
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send your request. Please try again.')
        } finally {
            setSendingInquiry(false)
        }
    }

    if (loading) return <PageLoader />
    if (!product) return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <div className="text-center px-4 pt-40 pb-24">
                <h1 className="font-display text-2xl font-bold text-forest-900 mb-6">Product not found</h1>
                <Link to="/products" className="inline-block bg-forest-900 text-white px-7 py-3.5 rounded-full font-semibold">Back to Products</Link>
            </div>
            <Footer />
        </div>
    )

    const isShea = /shea/i.test(product.slug || product.name || '')
    const type = REQUEST_TYPES[requestType]

    // Shea butter shows the two fixed tables above; other products use their backend values.
    const specTables = isShea
        ? sheaSpecTables.map(t => ({ ...t, rows: specs.filter(s => sheaSpecKeys.includes(s.key)) }))
        : [{ title: 'Product Specifications', values: product, rows: specs.filter(s => product[s.key]) }]

    // Images: product.images from the backend (or the single imageUrl), plus the shea butter photos.
    // Each item can be a plain URL string or an object like { url, alt }.
    const fromApi = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : []
    const images = [...fromApi, ...(isShea ? sheaPhotos : [])]
        .map(i => (typeof i === 'string' ? { url: i, alt: product.name } : { url: i?.url, alt: i?.alt || product.name }))
        .filter(i => i.url)
        .filter((i, idx, all) => all.findIndex(x => x.url === i.url) === idx)
    const mainImage = images[Math.min(activeImage, images.length - 1)]

    // Documents: [{ title, url, note }] from the backend, plus the shea butter documents.
    const documents = [
        ...(isShea ? sheaDocuments : []),
        ...(product.certificates ?? []).map(c => ({ title: c.title || c.name || 'Certificate', url: c.url || c.fileUrl, note: c.note })),
    ]
        .filter(c => c.url)
        .filter((c, idx, all) => all.findIndex(x => x.url === c.url) === idx)

    return (
        <div className="min-h-screen bg-white">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
                {/* Breadcrumb */}
                <div className="flex flex-wrap items-center gap-2 mb-8 font-body text-sm text-gray-500">
                    <Link to="/" className="hover:text-forest-900 transition-colors">Home</Link>
                    <span>/</span>
                    <Link to="/products" className="hover:text-forest-900 transition-colors">Products</Link>
                    <span>/</span>
                    <span className="text-forest-900 font-medium">{product.name}</span>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 mb-16">
                    {/* Images */}
                    <div>
                        <div className="relative">
                            <div className="rounded-2xl overflow-hidden bg-white shadow-sm aspect-[4/3]">
                                {mainImage ? (
                                    <img src={mainImage.url} alt={mainImage.alt} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-forest-900 flex items-center justify-center">
                                        <Package className="w-20 h-20 text-white/40" />
                                    </div>
                                )}
                            </div>
                            <div className="absolute top-4 left-4 flex gap-2">
                                {product.isFeatured && (
                                    <span className="px-3 py-1 bg-gold-400 text-forest-950 text-xs font-semibold rounded-full">Featured</span>
                                )}
                                {product.category?.name && (
                                    <span className="px-3 py-1 bg-forest-900 text-white text-xs font-semibold rounded-full">
                                        {product.category.name}
                                    </span>
                                )}
                            </div>
                        </div>

                        {images.length > 1 && (
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mt-4">
                                {images.map((img, i) => (
                                    <button
                                        key={img.url + i}
                                        type="button"
                                        onClick={() => setActiveImage(i)}
                                        aria-label={`Show photo ${i + 1}`}
                                        className={`aspect-square rounded-xl overflow-hidden border-2 ${i === activeImage ? 'border-forest-900' : 'border-transparent hover:border-gray-300'}`}
                                    >
                                        <img src={img.url} alt={img.alt} loading="lazy" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div>
                        {product.feedbacks?.length > 0 && (
                            <div className="flex items-center gap-2 mb-4">
                                <StarRating rating={Math.round(product.avgRating || 0)} size="md" />
                                <span className="font-body text-sm text-gray-600">
                                    {product.avgRating?.toFixed(1)} ({product.feedbacks.length} {product.feedbacks.length === 1 ? 'review' : 'reviews'})
                                </span>
                            </div>
                        )}

                        <h1 className="font-display text-3xl sm:text-4xl font-bold text-forest-900 mb-4">{product.name}</h1>

                        <div className="flex items-center gap-2 mb-6">
                            <MapPin className="w-4 h-4 text-gold-600" />
                            <span className="font-body text-gray-600">{product.origin}</span>
                        </div>

                        <p className="font-body text-gray-600 leading-relaxed mb-8">{product.description}</p>

                        {/* Specs tables */}
                        <div className="space-y-4 mb-8">
                            {specTables.map(table => (
                                <div key={table.title} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                                    <div className="px-5 py-3 bg-forest-900">
                                        <h3 className="font-display font-semibold text-white text-sm">{table.title}</h3>
                                    </div>
                                    <div className="divide-y divide-gray-50">
                                        {table.rows.map(({ key, label }) => (
                                            <div key={key} className="flex items-center px-5 py-3">
                                                <span className="font-body text-xs text-gray-500 w-28 shrink-0">{label}</span>
                                                <span className="font-body font-medium text-forest-900 text-sm">{table.values[key]}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <a
                                href="#quote"
                                onClick={() => setRequestType('quote')}
                                className="bg-forest-900 text-white px-7 py-3.5 rounded-full font-semibold hover:bg-forest-800"
                            >
                                Request a Quote
                            </a>
                            <a
                                href="#quote"
                                onClick={() => setRequestType('coa')}
                                className="border border-forest-900 text-forest-900 px-7 py-3.5 rounded-full font-semibold hover:bg-forest-900 hover:text-white"
                            >
                                Request Certificate of Analysis
                            </a>
                            {company.email && (
                                <a href={`mailto:${company.email}`} className="border border-forest-900 text-forest-900 px-7 py-3.5 rounded-full font-semibold hover:bg-forest-900 hover:text-white">
                                    Email Us
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                {/* Documents */}
                {documents.length > 0 && (
                    <div id="certificates" className="mb-16 scroll-mt-28">
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-6">Certificates and Documents</h2>
                        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {documents.map(c => (
                                <li key={c.url}>
                                    <a href={c.url} target="_blank" rel="noopener noreferrer" className={certCard}>
                                        <FileText className="w-6 h-6 shrink-0 text-forest-800 mt-0.5" />
                                        <span className="flex-1">
                                            <span className="block font-body font-semibold text-forest-900">{c.title}</span>
                                            {c.note && <span className="block font-body text-sm text-gray-600">{c.note}</span>}
                                        </span>
                                        <Download className="w-5 h-5 shrink-0 text-forest-800" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="grid lg:grid-cols-2 gap-12">
                    {/* Feedback */}
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-6">
                            Customer Reviews
                            {product.feedbacks?.length > 0 && (
                                <span className="ml-2 font-body text-base font-normal text-gray-500">({product.feedbacks.length})</span>
                            )}
                        </h2>

                        {product.feedbacks?.length > 0 ? (
                            <div className="space-y-4 mb-8">
                                {product.feedbacks.map(fb => (
                                    <div key={fb.id} className="bg-white rounded-xl p-5 border border-gray-100">
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <p className="font-body font-semibold text-forest-900">{fb.name}</p>
                                                <p className="font-body text-xs text-gray-500">{new Date(fb.createdAt).toLocaleDateString()}</p>
                                            </div>
                                            <StarRating rating={fb.rating} />
                                        </div>
                                        <p className="font-body text-gray-600 text-sm leading-relaxed">{fb.comment}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-xl p-8 border border-gray-100 text-center mb-8">
                                <Star className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                                <p className="font-body text-gray-500">No reviews yet. Be the first!</p>
                            </div>
                        )}

                        {/* Feedback form */}
                        {!submitted ? (
                            <div className="bg-white rounded-2xl border border-gray-100 p-6">
                                <h3 className="font-display font-semibold text-forest-900 text-lg mb-4">Leave a Review</h3>
                                <form onSubmit={submitFeedback} className="space-y-4">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Your Name</label>
                                            <input
                                                className={inputClass}
                                                placeholder="John Smith"
                                                value={feedbackForm.name}
                                                onChange={e => setFeedbackForm(p => ({ ...p, name: e.target.value }))}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>Email</label>
                                            <input
                                                type="email"
                                                className={inputClass}
                                                placeholder="john@company.com"
                                                value={feedbackForm.email}
                                                onChange={e => setFeedbackForm(p => ({ ...p, email: e.target.value }))}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Rating</label>
                                        <div className="flex gap-2">
                                            {[1, 2, 3, 4, 5].map(r => (
                                                <button
                                                    key={r}
                                                    type="button"
                                                    onClick={() => setFeedbackForm(p => ({ ...p, rating: r }))}
                                                >
                                                    <Star
                                                        className={`w-7 h-7 transition-colors ${r <= feedbackForm.rating ? 'text-gold-500 fill-gold-500' : 'text-gray-300'}`}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Comment</label>
                                        <textarea
                                            className={inputClass}
                                            rows={3}
                                            placeholder="Share your experience with this product..."
                                            value={feedbackForm.comment}
                                            onChange={e => setFeedbackForm(p => ({ ...p, comment: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 bg-forest-900 text-white py-3.5 rounded-full font-semibold hover:bg-forest-800 disabled:opacity-50">
                                        {submitting ? 'Submitting...' : <><Send className="w-4 h-4" /> Submit Review</>}
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="bg-forest-900/5 border border-forest-900/20 rounded-2xl p-8 text-center">
                                <CheckCircle className="w-10 h-10 text-forest-900 mx-auto mb-3" />
                                <h3 className="font-display font-semibold text-forest-900 text-lg mb-2">Thank you!</h3>
                                <p className="font-body text-gray-500 text-sm">Your review has been submitted and will be published after approval.</p>
                            </div>
                        )}
                    </div>

                    {/* Request form: quote or Certificate of Analysis */}
                    <div id="quote" className="scroll-mt-28">
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-6">{type.heading}</h2>

                        <div role="tablist" aria-label="Request type" className="grid grid-cols-2 gap-2 rounded-full bg-gray-100 p-1 mb-4">
                            {Object.entries(REQUEST_TYPES).map(([key, t]) => (
                                <button
                                    key={key}
                                    type="button"
                                    role="tab"
                                    aria-selected={requestType === key}
                                    onClick={() => setRequestType(key)}
                                    className={`rounded-full px-3 py-2.5 text-sm font-semibold transition-colors ${requestType === key ? 'bg-forest-900 text-white' : 'text-forest-900 hover:bg-white'}`}
                                >
                                    {t.tab}
                                </button>
                            ))}
                        </div>

                        {requestType === 'coa' && (
                            <p className="font-body text-sm text-gray-600 mb-4">
                                Tell us where to send it. We will email the Certificate of Analysis for {product.name} as a PDF.
                            </p>
                        )}

                        <div className="bg-white rounded-2xl border border-gray-100 p-6">
                            <form onSubmit={submitInquiry} className="space-y-4">
                                <div>
                                    <label className={labelClass}>Product</label>
                                    <input className={`${inputClass} bg-gray-50`} value={product.name} readOnly />
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Full Name *</label>
                                        <input className={inputClass} placeholder="John Smith" value={inquiryForm.name}
                                            onChange={e => setInquiryForm(p => ({ ...p, name: e.target.value }))} required />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Email *</label>
                                        <input type="email" className={inputClass} placeholder="john@company.com" value={inquiryForm.email}
                                            onChange={e => setInquiryForm(p => ({ ...p, email: e.target.value }))} required />
                                    </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Company</label>
                                        <input className={inputClass} placeholder="Acme Corp" value={inquiryForm.company}
                                            onChange={e => setInquiryForm(p => ({ ...p, company: e.target.value }))} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>{type.countryLabel}</label>
                                        <input className={inputClass} placeholder="Germany" value={inquiryForm.country}
                                            onChange={e => setInquiryForm(p => ({ ...p, country: e.target.value }))}
                                            required={type.countryRequired} />
                                    </div>
                                </div>

                                {type.showQuantity && (
                                    <div>
                                        <label className={labelClass}>Required Quantity</label>
                                        <input className={inputClass} placeholder="e.g. 50 MT per month" value={inquiryForm.quantity}
                                            onChange={e => setInquiryForm(p => ({ ...p, quantity: e.target.value }))} />
                                    </div>
                                )}

                                {type.showBatch && (
                                    <div>
                                        <label className={labelClass}>Batch Number (optional)</label>
                                        <input className={inputClass} placeholder="Leave blank for the latest batch" value={inquiryForm.batch}
                                            onChange={e => setInquiryForm(p => ({ ...p, batch: e.target.value }))} />
                                    </div>
                                )}

                                <div>
                                    <label className={labelClass}>{type.messageLabel}</label>
                                    <textarea className={inputClass} rows={type.showBatch ? 3 : 4} placeholder={type.placeholder}
                                        value={inquiryForm.message}
                                        onChange={e => setInquiryForm(p => ({ ...p, message: e.target.value }))}
                                        required={type.messageRequired} />
                                </div>
                                <button type="submit" disabled={sendingInquiry} className="w-full flex items-center justify-center gap-2 bg-gold-400 text-forest-950 py-3.5 rounded-full font-semibold hover:bg-gold-500 disabled:opacity-50">
                                    {sendingInquiry ? 'Sending...' : <><Send className="w-4 h-4" /> {type.button}</>}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}