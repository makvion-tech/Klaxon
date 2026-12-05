import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { exportSteps, packagingOptions, documents, incoterms } from '../components/content'

const List = ({ items }) => (
    <ul className="list-disc pl-5 space-y-2 font-body text-gray-700">
        {items.map(i => <li key={i}>{i}</li>)}
    </ul>
)

export default function HowWeExport() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Our Process"
                title="Our Export Process"
                text="The stages from your first enquiry to shipment."
            />

            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
                <ol>
                    {exportSteps.map((step, i) => (
                        <li key={step.title} className="relative flex gap-5 pb-10 last:pb-0">
                            {i < exportSteps.length - 1 && (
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

            <section className="bg-ivory-100 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12">
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Sourcing</h2>
                        <p className="font-body text-gray-700 leading-relaxed">
                            We source from Nigerian agricultural-producing communities, farmers, aggregators, processors and
                            established supply partners. Sourcing locations depend on the commodity, availability, quality
                            requirements and order volume.
                        </p>
                    </div>
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Packaging and Labelling</h2>
                        <p className="font-body text-gray-700 leading-relaxed mb-3">
                            Options depend on the commodity and the buyer’s specification. Custom packaging is subject to
                            supplier and processor capabilities.
                        </p>
                        <List items={packagingOptions} />
                        {/* NEW: packaging photo */}
                        <img
                            src="/images/products/shea-butter-bulk-carton.jpg"
                            alt="Shea butter packed in a lined export carton"
                            loading="lazy"
                            className="mt-4 w-full rounded-xl aspect-[4/3] object-cover"
                        />
                    </div>
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Export Documentation</h2>
                        <p className="font-body text-gray-700 leading-relaxed mb-3">
                            We coordinate documents with producers, inspection companies, laboratories, freight forwarders,
                            customs agents and regulators. Relevant documents may include:
                        </p>
                        <List items={documents} />
                    </div>
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Delivery Terms and Ports</h2>
                        <p className="font-body text-gray-700 leading-relaxed mb-3">
                            We can structure transactions using internationally recognised Incoterms, according to buyer
                            requirements and agreed commercial arrangements:
                        </p>
                        <List items={incoterms.map(t => `${t.code}: ${t.name}`)} />
                        <p className="font-body text-gray-700 leading-relaxed mt-3">
                            Lagos seaports are among the potential export gateways. The port of loading is confirmed
                            according to the sourcing location, shipping arrangements and destination.
                        </p>
                    </div>
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Payment Terms and Delivery Time</h2>
                        <p className="font-body text-gray-700 leading-relaxed">
                            Payment terms are negotiated according to the buyer, order volume, commodity availability and
                            contractual arrangements. Delivery time depends on product availability, processing, inspection,
                            documentation and shipping schedules. Both are stated in each commercial quotation.
                        </p>
                    </div>
                    <div>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Samples and Shipment Tracking</h2>
                        <p className="font-body text-gray-700 leading-relaxed">
                            Samples can be arranged subject to availability, sample size, courier charges and buyer
                            requirements. After cargo booking and dispatch, tracking and dispatch updates can be provided
                            through the relevant shipping line or logistics partner.
                        </p>
                    </div>
                </div>
            </section>

            <section className="bg-forest-900 py-14 px-4 text-center">
                <h2 className="font-display text-3xl font-bold text-white mb-6">Ready to Send an Enquiry?</h2>
                <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 bg-gold-400 text-forest-950 px-7 py-3.5 rounded-full font-body font-semibold hover:bg-gold-500"
                >
                    Request a Quotation
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </section>

            <Footer />
        </div>
    )
}