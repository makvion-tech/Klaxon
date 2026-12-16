import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import EnquiryForm from '../components/ui/EnquiryForm'
import { company } from '../components/company'
import { whatsappLink } from '../components/content'

const details = [
    { icon: MapPin, label: 'Address', value: company.address },
    { icon: Phone, label: 'Phone', value: company.phone, href: `tel:${company.phone?.replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email', value: company.email, href: `mailto:${company.email}` },
].filter(d => d.value)

export default function Contact() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Contact Us"
                title="Send Us Your Enquiry"
                text="Tell us the product, quantity and destination you have in mind, and we will respond with a quotation."
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-5 gap-10 items-start">
                <div className="lg:col-span-2 bg-gold-400 rounded-2xl p-8">
                    <h2 className="font-display text-2xl font-bold text-forest-950 mb-6">Contact Details</h2>
                    <ul className="space-y-6">
                        {details.map(({ icon: Icon, label, value, href }) => (
                            <li key={label} className="flex gap-4">
                                <span className="w-10 h-10 shrink-0 rounded-full bg-forest-900 flex items-center justify-center">
                                    <Icon className="w-5 h-5 text-white" />
                                </span>
                                <div className="font-body text-forest-950 break-words min-w-0">
                                    <p className="font-semibold">{label}</p>
                                    {href ? (
                                        <a href={href} className="text-sm underline underline-offset-4">{value}</a>
                                    ) : (
                                        <p className="text-sm">{value}</p>
                                    )}
                                </div>
                            </li>
                        ))}
                        <li className="flex gap-4">
                            <span className="w-10 h-10 shrink-0 rounded-full bg-forest-900 flex items-center justify-center">
                                <MessageCircle className="w-5 h-5 text-white" />
                            </span>
                            <div className="font-body text-forest-950 min-w-0">
                                <p className="font-semibold">WhatsApp</p>
                                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4">
                                    Start a chat
                                </a>
                            </div>
                        </li>
                    </ul>
                </div>

                <div className="lg:col-span-3">
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-6">Enquiry Form</h2>
                    <EnquiryForm />
                </div>
            </section>

            <Footer />
        </div>
    )
}