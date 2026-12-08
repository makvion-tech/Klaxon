import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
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
            <PageHero
                label="Quality"
                title="Shea Butter Certificate of Analysis"
                text={`The tests ${company.name} can report for a shea butter batch.`}
            />

            <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-12 font-body text-gray-700 leading-relaxed">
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