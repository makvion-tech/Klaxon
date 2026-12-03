import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { qaChecks } from '../components/content'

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