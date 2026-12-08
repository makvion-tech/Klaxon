import { Link } from 'react-router-dom'
import { ArrowRight, Download } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { qaChecks } from '../components/content'

const downloads = [
    { label: 'Safety Data Sheet: Shea Butter', href: '/docs/shea-butter-safety-data-sheet.pdf' },
    { label: 'Production Flow Chart: Shea Butter', href: '/docs/shea-butter-production-flow.pdf' },
    { label: 'Shea Butter Product Flyer', href: '/docs/shea-butter-flyer.jpg' },
]

const gallery = [
    { src: '/images/products/shea-butter-jars.jpg', alt: 'Packed jars of Klaxon organic shea butter' },
    { src: '/images/products/shea-butter-texture-1.jpg', alt: 'Close-up of shea butter texture' },
    { src: '/images/products/shea-butter-texture-2.jpg', alt: 'Close-up of shea butter surface' },
    { src: '/images/products/shea-butter-texture-3.jpg', alt: 'Shea butter in container' },
]

export default function QualityAssurance() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Quality"
                title="Quality Assurance"
                text="How we work with producers and partners to meet buyer specifications."
            />

            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-12 font-body text-gray-700 leading-relaxed">
                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Our Approach</h2>
                    <p>
                        We coordinate quality assurance with producers, processors and relevant technical partners.
                        The checks used depend on the product, the buyer’s requirements and the regulations of the
                        destination market.
                    </p>
                </div>

                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Quality Checks</h2>
                    <p className="mb-3">Depending on the product, checks may include:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        {qaChecks.map(c => <li key={c}>{c}</li>)}
                    </ul>
                </div>

                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Laboratory Testing and Inspection</h2>
                    <p>
                        Independent laboratory testing and third-party inspection, including SGS or another inspection
                        provider agreed with the buyer, can be arranged subject to the requirements of the transaction.
                        Results are shared as a Certificate of Analysis or inspection report where applicable.
                    </p>
                </div>

                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Specifications</h2>
                    <p>
                        Grades, specifications and supply capacities are confirmed for each product and each quotation.
                        If you have a purchase specification, send it with your enquiry.
                    </p>
                </div>

                {/* NEW: documents */}
                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Documents</h2>
                    <Link to="/certificate-of-analysis" className="block mb-3 text-forest-900 font-semibold underline underline-offset-4">
                        Shea Butter Certificate of Analysis
                    </Link>
                    <ul className="space-y-3">
                        {downloads.map(d => (
                            <li key={d.href}>
                                <a
                                    href={d.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-forest-900 font-semibold underline underline-offset-4"
                                >
                                    <Download className="w-4 h-4" />
                                    {d.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* NEW: product photos */}
                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Product Photos</h2>
                    <div className="grid grid-cols-2 gap-4">
                        {gallery.map(g => (
                            <img
                                key={g.src}
                                src={g.src}
                                alt={g.alt}
                                loading="lazy"
                                className="w-full aspect-square object-cover rounded-xl"
                            />
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-forest-900 py-14 px-4 text-center">
                <h2 className="font-display text-3xl font-bold text-white mb-6">Have a Specification in Mind?</h2>
                <Link to="/contact" className="inline-flex items-center gap-2 bg-gold-400 text-forest-950 px-7 py-3.5 rounded-full font-body font-semibold hover:bg-gold-500">
                    Request a Quotation
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </section>

            <Footer />
        </div>
    )
}