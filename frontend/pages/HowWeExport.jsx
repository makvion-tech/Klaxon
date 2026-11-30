import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'

// Confirm that every step matches how the company really works
const steps = [
    {
        title: 'Enquiry',
        text: 'Send us the product, variant, quantity, destination country and any specification you need.',
    },
    {
        title: 'Quotation and Agreement',
        text: 'We discuss availability, price, payment terms, delivery terms and timing. Both sides agree these before the order goes ahead.',
    },
    {
        title: 'Sourcing',
        text: 'We source the commodity according to the agreed order.',
    },
    {
        title: 'Quality Checks',
        text: 'The produce is checked against the agreed specification before shipment.',
    },
    {
        title: 'Packaging',
        text: 'The goods are packed and labelled as agreed for your order.',
    },
    {
        title: 'Export Documents',
        text: 'The documents needed for the shipment are confirmed and prepared. Requirements vary by product and destination.',
    },
    {
        title: 'Shipping',
        text: 'The goods are moved according to the agreed delivery terms.',
    },
]

export default function HowWeExport() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Our Process"
                title="How We Export"
                text="The main steps from your first enquiry to shipment."
            />

            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
                <ol>
                    {steps.map((step, i) => (
                        <li key={step.title} className="relative flex gap-5 pb-10 last:pb-0">
                            {i < steps.length - 1 && (
                                <span className="absolute left-5 top-10 bottom-0 w-px bg-forest-900/30" />
                            )}
                            <span className="w-10 h-10 shrink-0 rounded-full bg-forest-900 text-white font-body font-semibold flex items-center justify-center">
                                {i + 1}
                            </span>
                            <div className="pt-1">
                                <h2 className="font-display text-xl font-bold text-forest-900 mb-2">{step.title}</h2>
                                <p className="font-body text-gray-600 leading-relaxed">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="bg-forest-900 py-14 px-4 text-center">
                <h2 className="font-display text-3xl font-bold text-white mb-6">Ready to Send an Enquiry?</h2>
                <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 bg-gold-400 text-forest-950 px-7 py-3.5 rounded-full font-body font-semibold hover:bg-gold-500"
                >
                    Request a Quote
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </section>

            <Footer />
        </div>
    )
}