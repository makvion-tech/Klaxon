import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import { company } from '../components/company'

// Fill this in ONLY from a signed lab report on your own batch.
// `spec` = your agreed limits, `results` = the lab's measured values.
// Keys must match the parameter names below, e.g. 'Peroxide value': '...'
const batch = {
    number: '',
    analysedOn: '',
    lab: '',
    spec: {},
    results: {},
}

// [parameter, unit, test method]. Confirm the methods with your laboratory.
const sections = [
    {
        title: 'Main Parameters',
        rows: [
            ['Free fatty acid (FFA)', '% (as oleic)', 'AOCS Ca 5a-40 / ISO 660'],
            ['Peroxide value (PV)', 'meq O₂/kg', 'AOCS Cd 8-53'],
            ['Moisture and volatiles', '%', 'AOCS Ca 2b-38 / ISO 662'],
            ['Refractive index', 'at 40 °C', 'ISO 6320 / AOCS Cc 7-25'],
            ['Saponification value', 'mg KOH/g', 'AOCS Cd 3-25'],
            ['Unsaponifiable matter', '%', 'AOCS Ca 6a-40'],
            ['Slip melting point', '°C', 'AOCS Cc 3-25'],
            ['Colour', 'visual grade', 'AOCS Cc 13e-92'],
            ['Iodine value', 'g I₂/100 g', 'AOCS Cd 1-25 / Wijs'],
        ],
    },
    {
        title: 'Physical and Chemical Analysis',
        rows: [
            ['Appearance', '', 'Visual'],
            ['Colour', '', 'Visual / AOCS Cc 13e-92'],
            ['Odour', '', 'Organoleptic'],
            ['Texture', '', 'Tactile'],
            ['Slip melting point', '°C', 'AOCS Cc 3-25'],
            ['Specific gravity (25 °C)', '', 'AOCS Cc 10a-25'],
            ['Refractive index (40 °C)', '', 'AOCS Cc 7-25'],
            ['Free fatty acid (as oleic)', '%', 'AOCS Ca 5a-40'],
            ['Moisture and volatile matter', '%', 'AOCS Ca 2c-25'],
            ['Peroxide value', 'meq O₂/kg', 'AOCS Cd 8-53'],
            ['Iodine value', 'g I₂/100 g', 'AOCS Cd 1-25'],
            ['Saponification value', 'mg KOH/g', 'AOCS Cd 3-25'],
            ['Unsaponifiable matter', '%', 'AOCS Ca 6a-40'],
            ['Insoluble impurities', '%', 'AOCS Ca 3a-46'],
            ['Acid value', 'mg KOH/g', 'AOCS Cd 3d-63'],
            ['Soap content', '%', 'AOCS Cc 17-95'],
            ['Trans fatty acids', '%', 'AOCS Ce 1h-05'],
        ],
    },
    {
        title: 'Fatty Acid Profile',
        rows: [
            ['Oleic acid (C18:1)', '%', 'GC'],
            ['Stearic acid (C18:0)', '%', 'GC'],
            ['Linoleic acid (C18:2)', '%', 'GC'],
            ['Palmitic acid (C16:0)', '%', 'GC'],
            ['Arachidic acid (C20:0)', '%', 'GC'],
        ],
    },
    {
        title: 'Microbiology',
        rows: [
            ['Total aerobic plate count', 'CFU/g', 'As stated by laboratory'],
            ['Yeast and mould', 'CFU/g', 'As stated by laboratory'],
            ['Escherichia coli', 'in 1 g', 'As stated by laboratory'],
            ['Salmonella', 'in 25 g', 'As stated by laboratory'],
            ['Coliforms', 'CFU/g', 'As stated by laboratory'],
        ],
    },
    {
        title: 'Heavy Metals and Contaminants',
        rows: [
            ['Lead (Pb)', 'ppm', 'ICP-MS'],
            ['Arsenic (As)', 'ppm', 'ICP-MS'],
            ['Cadmium (Cd)', 'ppm', 'ICP-MS'],
            ['Mercury (Hg)', 'ppm', 'ICP-MS'],
            ['Pesticide residues', '', 'GC-MS / LC-MS'],
            ['Aflatoxins (total)', 'µg/kg', 'HPLC'],
            ['Solvent residues', '', 'As stated by laboratory'],
        ],
    },
]

const headings = ['Parameter', 'Specification', 'Unit', 'Method', 'Result']

export default function SheaButterCoa() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <header className="max-w-5xl mx-auto px-4 sm:px-6 pt-32">
                <p className="font-body text-sm text-gray-500 mb-6">
                    <Link to="/">Home</Link> › <Link to="/quality-assurance">Quality</Link> › Certificate of Analysis
                </p>
                <span className="inline-block bg-forest-800 text-white text-xs font-semibold rounded-full px-3 py-1 mb-5">Quality</span>
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-forest-900 mb-5 max-w-3xl">
                    Shea Butter Certificate of Analysis: What {company.name} Can Report
                </h1>
                <p className="font-body text-lg text-gray-600 max-w-2xl">
                    Each certificate relates to one batch. The tables below set out the tests; ask us for the
                    measured values for your order.
                </p>
            </header>

            <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12 font-body text-gray-700 leading-relaxed">
                <p className="rounded-2xl border border-gold-400/40 bg-ivory-100 p-6">
                    A shea butter Certificate of Analysis sets each laboratory result beside the limit agreed for
                    it, including free fatty acid, peroxide value, moisture and melting point.
                </p>

                <div>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">What the Certificate Shows</h2>
                    <p>
                        A Certificate of Analysis records the laboratory results for one particular batch, so a buyer
                        can compare them with the limits agreed for the order. The tests carried out depend on the
                        buyer’s requirements and the rules of the destination market.
                    </p>
                    {batch.number && (
                        <p className="mt-4 font-semibold">
                            Batch {batch.number}, analysed {batch.analysedOn} by {batch.lab}
                        </p>
                    )}
                </div>

                {sections.map(s => (
                    <div key={s.title}>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-4">{s.title}</h2>
                        <div className="overflow-x-auto rounded-xl border border-gray-200">
                            <table className="w-full min-w-[640px] text-sm text-left">
                                <thead className="bg-ivory-100 text-forest-900">
                                    <tr>
                                        {headings.map(h => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {s.rows.map(([name, unit, method]) => (
                                        <tr key={name} className="border-t border-gray-200">
                                            <th scope="row" className="px-4 py-3 font-semibold">{name}</th>
                                            <td className="px-4 py-3">{batch.spec[name] || 'Agreed per order'}</td>
                                            <td className="px-4 py-3">{unit || '—'}</td>
                                            <td className="px-4 py-3">{method}</td>
                                            <td className="px-4 py-3">{batch.results[name] || 'On batch COA'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}

                <Link to="/contact" className="inline-flex items-center gap-2 bg-forest-900 text-white px-7 py-3.5 rounded-full font-semibold hover:bg-forest-800">
                    Request a Batch Certificate
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </section>

            <Footer />
        </div>
    )
}