import { useState } from 'react'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../src/utils/api'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { company } from '../components/company'

const inputClass =
    'w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-forest-950 ' +
    'focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-transparent'
const labelClass = 'block font-body text-sm font-semibold text-forest-900 mb-1.5'

const details = [
    { icon: MapPin, label: 'Address', value: company.address },
    { icon: Phone, label: 'Phone', value: company.phone },
    { icon: Mail, label: 'Email', value: company.email },
].filter(d => d.value)

const emptyForm = { name: '', email: '', company: '', message: '' }

const fields = [
    { name: 'name', label: 'Full Name', type: 'text', autoComplete: 'name', required: true },
    { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email', required: true },
    { name: 'company', label: 'Company (optional)', type: 'text', autoComplete: 'organization', required: false, wide: true },
]

export default function Contact() {
    const [form, setForm] = useState(emptyForm)
    const [loading, setLoading] = useState(false)

    const handleChange = e => {
        const { name, value } = e.target
        setForm(p => ({ ...p, [name]: value }))
    }

    const handleSubmit = async e => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.post('/inquiries', form)
            toast.success('Your enquiry has been sent.')
            setForm(emptyForm)
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Contact Us"
                title="Send Us Your Enquiry"
                text="Ask about our products or tell us what you would like to order."
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-5 gap-10 items-start">
                <div className="lg:col-span-2 bg-gold-400 rounded-2xl p-8">
                    <h2 className="font-display text-2xl font-bold text-forest-950 mb-6">Contact Details</h2>
                    <ul className="space-y-6">
                        {details.map(({ icon: Icon, label, value }) => (
                            <li key={label} className="flex gap-4">
                                <span className="w-10 h-10 shrink-0 rounded-full bg-forest-900 flex items-center justify-center">
                                    <Icon className="w-5 h-5 text-white" />
                                </span>
                                <div className="font-body text-forest-950 break-words min-w-0">
                                    <p className="font-semibold">{label}</p>
                                    <p className="text-sm">{value}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="lg:col-span-3">
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-6">Enquiry Form</h2>
                    <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-5">
                        {fields.map(f => (
                            <div key={f.name} className={f.wide ? 'sm:col-span-2' : ''}>
                                <label htmlFor={f.name} className={labelClass}>{f.label}</label>
                                <input
                                    id={f.name}
                                    name={f.name}
                                    type={f.type}
                                    autoComplete={f.autoComplete}
                                    required={f.required}
                                    value={form[f.name]}
                                    onChange={handleChange}
                                    className={inputClass}
                                />
                            </div>
                        ))}
                        <div className="sm:col-span-2">
                            <label htmlFor="message" className={labelClass}>Message</label>
                            <textarea
                                id="message"
                                name="message"
                                rows={6}
                                required
                                value={form.message}
                                onChange={handleChange}
                                placeholder="Product, quantity and destination"
                                className={inputClass}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="justify-self-start inline-flex items-center gap-2 bg-forest-900 text-white px-7 py-3.5 rounded-full font-body font-semibold hover:bg-forest-800 transition-colors disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                            {loading ? 'Sending...' : 'Send Enquiry'}
                        </button>
                    </form>
                </div>
            </section>

            <Footer />
        </div>
    )
}