import { qaChecks } from './content'

// Quality assurance text (moved here from the old Quality Assurance page).
// Shown on the shea butter product page only.
export default function SheaButterQuality() {
    return (
        <section id="quality" className="mb-16 scroll-mt-28 max-w-3xl font-body text-gray-700 leading-relaxed">
            <h2 className="font-display text-2xl font-bold text-forest-900 mb-6">Quality Assurance</h2>

            <div className="space-y-8">
                <div>
                    <h3 className="font-display text-lg font-semibold text-forest-900 mb-2">Our approach</h3>
                    <p>
                        We coordinate quality assurance with producers, processors and relevant technical partners.
                        The checks used depend on the product, the buyer’s requirements and the regulations of the
                        destination market.
                    </p>
                </div>

                <div>
                    <h3 className="font-display text-lg font-semibold text-forest-900 mb-2">Quality checks</h3>
                    <p className="mb-3">Depending on the product, checks may include:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        {qaChecks.map(c => <li key={c}>{c}</li>)}
                    </ul>
                </div>

                <div>
                    <h3 className="font-display text-lg font-semibold text-forest-900 mb-2">Laboratory testing and inspection</h3>
                    <p>
                        Independent laboratory testing and third-party inspection, including SGS or another inspection
                        provider agreed with the buyer, can be arranged subject to the requirements of the transaction.
                        Results are shared as a Certificate of Analysis or inspection report where applicable.
                    </p>
                </div>

                <div>
                    <h3 className="font-display text-lg font-semibold text-forest-900 mb-2">Specifications</h3>
                    <p>
                        Grades, specifications and supply capacities are confirmed for each product and each quotation.
                        If you have a purchase specification, send it with your enquiry.
                    </p>
                </div>
            </div>
        </section>
    )
}