import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import { company } from '../components/company'

// Batch details and results come from the signed lab report for this batch.
// Results are grouped by table title, then keyed by parameter name.
// Add `lab` once you have the laboratory's name from the report.
const batch = {
    number: 'EMI-RSB-2025-1203-001',
    analysedOn: '2025-12-03',
    lab: '',
    manufacturedOn: '2025-11-28',
    bestBefore: '2027-11-28',
    quantity: '20,000 kg',
    packing: '25 kg food-grade lined cartons: 800 cartons, 40 per pallet × 20 pallets, 1 × 20 ft FCL',
    spec: {},
    results: {
        'Refined: Physical and Chemical Analysis': {
            'Appearance': 'Smooth, solid butter',
            'Colour': 'White; 1.8 R / 18 Y',
            'Odour': 'Neutral',
            'Texture': 'Smooth, creamy',
            'Slip melting point': '37.2 °C',
            'Specific gravity (25 °C)': '0.918',
            'Refractive index (40 °C)': '1.465',
            'Free fatty acid (as oleic)': '0.05 %',
            'Moisture and volatile matter': '0.02 %',
            'Peroxide value': '0.4 meq/kg',
            'Iodine value': '59.2 g I₂/100 g',
            'Saponification value': '184 mg KOH/g',
            'Unsaponifiable matter': '5.2 %',
            'Insoluble impurities': '< 0.01 %',
            'Acid value': '0.10 mg KOH/g',
            'Soap content': '< 0.001 %',
            'Trans fatty acids': '0.3 %',
        },
        'Refined: Fatty Acid Profile by GC': {
            'Oleic acid (C18:1)': '47.8 %',
            'Stearic acid (C18:0)': '42.1 %',
            'Linoleic acid (C18:2)': '5.4 %',
            'Palmitic acid (C16:0)': '3.8 %',
            'Arachidic acid (C20:0)': '0.9 %',
        },
        'Refined: Microbiology': {
            'Total aerobic plate count': '< 10 CFU/g',
            'Yeast and mould': '< 10 CFU/g',
            'Escherichia coli': 'Not detected',
            'Salmonella': 'Not detected',
            'Coliforms': '< 10 CFU/g',
        },
        'Refined: Heavy Metals and Contaminants': {
            'Lead (Pb)': '< 0.02 ppm',
            'Arsenic (As)': '< 0.02 ppm',
            'Cadmium (Cd)': '< 0.01 ppm',
            'Mercury (Hg)': '< 0.01 ppm',
            'Pesticide residues': 'Compliant',
            'Aflatoxins (total)': '< 1.0 µg/kg',
            'Solvent residues': 'Not detected',
        },
    },
}

// [parameter, unit, test method, target specification]
const sections = [
    {
        title: 'Unrefined Grade A: Main Parameters',
        rows: [
            ['Free fatty acid (FFA)', '% (as oleic)', 'AOCS Ca 5a-40 / ISO 660', '≤ 1'],
            ['Peroxide value (PV)', 'meq O₂/kg', 'AOCS Cd 8-53', '≤ 5'],
            ['Moisture and volatiles', '%', 'AOCS Ca 2b-38 / ISO 662', '≤ 0.1'],
            ['Refractive index', 'at 40 °C', 'ISO 6320 / AOCS Cc 7-25', '1.46–1.47'],
            ['Saponification value', 'mg KOH/g', 'AOCS Cd 3-25', '170–195'],
            ['Unsaponifiable matter', '%', 'AOCS Ca 6a-40', '3–10'],
            ['Slip melting point', '°C', 'AOCS Cc 3-25', '32–45'],
            ['Colour', 'visual grade', 'AOCS Cc 13e-92', 'Ivory to pale yellow'],
            ['Iodine value', 'g I₂/100 g', 'AOCS Cd 1-25 / Wijs', '52–68'],
        ],
    },
    {
        title: 'Refined: Physical and Chemical Analysis',
        rows: [
            ['Appearance', '', 'Visual', 'Smooth, solid butter at room temperature'],
            ['Colour', '', 'Visual / AOCS Cc 13e-92', 'White to cream; Lovibond ≤ 4.0 R / ≤ 40 Y (5¼" cell)'],
            ['Odour', '', 'Organoleptic', 'Neutral / odourless'],
            ['Texture', '', 'Tactile', 'Smooth, creamy, non-grainy'],
            ['Slip melting point', '°C', 'AOCS Cc 3-25', '32–45 °C'],
            ['Specific gravity (25 °C)', '', 'AOCS Cc 10a-25', '0.910–0.925'],
            ['Refractive index (40 °C)', '', 'AOCS Cc 7-25', '1.460–1.470 at 40 °C'],
            ['Free fatty acid (as oleic)', '%', 'AOCS Ca 5a-40', '≤ 0.1 %'],
            ['Moisture and volatile matter', '%', 'AOCS Ca 2c-25', '≤ 0.10 %'],
            ['Peroxide value', 'meq O₂/kg', 'AOCS Cd 8-53', '≤ 5.0 meq/kg'],
            ['Iodine value', 'g I₂/100 g', 'AOCS Cd 1-25', '52–68 g I₂/100 g'],
            ['Saponification value', 'mg KOH/g', 'AOCS Cd 3-25', '170–195 mg KOH/g'],
            ['Unsaponifiable matter', '%', 'AOCS Ca 6a-40', '3–10 %'],
            ['Insoluble impurities', '%', 'AOCS Ca 3a-46', '≤ 0.05 %'],
            ['Acid value', 'mg KOH/g', 'AOCS Cd 3d-63', '≤ 0.6 mg KOH/g'],
            ['Soap content', '%', 'AOCS Cc 17-95', '≤ 0.005 %'],
            ['Trans fatty acids', '%', 'AOCS Ce 1h-05', '≤ 1.0 %'],
        ],
    },
    {
        title: 'Refined: Fatty Acid Profile by GC',
        rows: [
            ['Oleic acid (C18:1)', '%', 'GC', '38–55 %'],
            ['Stearic acid (C18:0)', '%', 'GC', '32–48 %'],
            ['Linoleic acid (C18:2)', '%', 'GC', '3–10 %'],
            ['Palmitic acid (C16:0)', '%', 'GC', '2–8 %'],
            ['Arachidic acid (C20:0)', '%', 'GC', '0–3 %'],
        ],
    },
    {
        title: 'Refined: Microbiology',
        rows: [
            ['Total aerobic plate count', 'CFU/g', 'As stated by laboratory', '≤ 500 CFU/g'],
            ['Yeast and mould', 'CFU/g', 'As stated by laboratory', '≤ 50 CFU/g'],
            ['Escherichia coli', 'in 1 g', 'As stated by laboratory', 'Absent in 1 g'],
            ['Salmonella', 'in 25 g', 'As stated by laboratory', 'Absent in 25 g'],
            ['Coliforms', 'CFU/g', 'As stated by laboratory', '≤ 10 CFU/g'],
        ],
    },
    {
        title: 'Refined: Heavy Metals and Contaminants',
        rows: [
            ['Lead (Pb)', 'ppm', 'ICP-MS', '≤ 0.5 ppm'],
            ['Arsenic (As)', 'ppm', 'ICP-MS', '≤ 0.5 ppm'],
            ['Cadmium (Cd)', 'ppm', 'ICP-MS', '≤ 0.2 ppm'],
            ['Mercury (Hg)', 'ppm', 'ICP-MS', '≤ 0.1 ppm'],
            ['Pesticide residues', '', 'GC-MS / LC-MS', 'Compliant with EU Reg. 396/2005'],
            ['Aflatoxins (total)', 'µg/kg', 'HPLC', '≤ 10 µg/kg'],
            ['Solvent residues', '', '—', 'Not applicable (solvent-free process)'],
        ],
    },
]

const explained = {
    'Free fatty acid (FFA)': 'How far the fat has broken down',
    'Peroxide value (PV)': 'Early sign of oxidation',
    'Moisture and volatiles': 'Water and matter that evaporates',
    'Refractive index': 'Helps confirm identity and purity',
    'Saponification value': 'Used in soap formulation',
    'Unsaponifiable matter': 'Portion that does not turn to soap',
    'Slip melting point': 'Temperature at which it softens and moves',
    'Colour': 'Visual grade of the butter',
    'Iodine value': 'Level of unsaturated fat',
}

const layout = title => {
    if (title.startsWith('Unrefined')) return ['Parameter', 'Grade A specification', 'Unit', 'Method', 'Result', 'Explained']
    if (title.includes('Fatty Acid')) return ['Fatty acid', 'Specification', 'Result']
    if (title.includes('Microbiology')) return ['Parameter', 'Specification', 'Result']
    return ['Parameter', 'Specification', 'Result', 'Method']
}

const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const get = t => sections.find(s => s.title === t)

const jumpLinks = [
    ['Unrefined Grade A', 'Unrefined Grade A: Main Parameters'],
    ['Physical and chemical', 'Refined: Physical and Chemical Analysis'],
    ['Fatty acids', 'Refined: Fatty Acid Profile by GC'],
    ['Microbiology', 'Refined: Microbiology'],
    ['Contaminants', 'Refined: Heavy Metals and Contaminants'],
]

function CoaTable({ s, note, caption }) {
    const cols = layout(s.title)
    const hasBatch = Boolean(batch.number) && batch.results[s.title]

    const cellText = (h, name, unit, method, target) =>
        h === 'Explained' ? explained[name]
        : h === 'Unit' ? unit
        : h === 'Method' ? method
        : batch.spec[name] || target

    const ResultValue = ({ result }) =>
        result ? (
            <span className="inline-flex items-start gap-2 font-semibold text-forest-900">
                <Check className="w-4 h-4 mt-1 shrink-0 text-forest-800" aria-label="Within specification" />
                <span>{result}</span>
            </span>
        ) : (
            <span className="text-gray-500">On batch COA</span>
        )

    return (
        <div id={slug(s.title)} className="scroll-mt-28 min-w-0">
            <h3 className="font-display text-xl sm:text-2xl font-bold text-forest-900 mb-4">{s.title}</h3>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                {caption && (
                    <p className="px-4 sm:px-5 py-4 bg-forest-900 text-white text-base font-semibold">{caption}</p>
                )}

                {/* Phones: one card per row */}
                <ul className="md:hidden divide-y divide-gray-200">
                    {s.rows.map(([name, unit, method, target]) => {
                        const result = batch.results[s.title]?.[name]
                        return (
                            <li key={name} className="px-4 py-4 space-y-2">
                                <p className="font-semibold text-forest-900">{name}</p>
                                <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-1.5 text-base">
                                    {cols.slice(1).map(h => {
                                        const value = h === 'Result' ? null : cellText(h, name, unit, method, target)
                                        if (h !== 'Result' && !value) return null
                                        return (
                                            <div key={h} className="contents">
                                                <dt className="text-sm text-gray-500 pt-0.5">{h}</dt>
                                                <dd className={h === 'Result' ? 'bg-gold-400/10 rounded-md px-2 py-1 -mx-2' : 'text-gray-700 break-words'}>
                                                    {h === 'Result' ? <ResultValue result={result} /> : value}
                                                </dd>
                                            </div>
                                        )
                                    })}
                                </dl>
                            </li>
                        )
                    })}
                </ul>

                {/* Tablets and desktops: full table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-base text-left">
                        <thead className="bg-ivory-100 text-forest-900 text-sm">
                            <tr>
                                {cols.map(h => (
                                    <th key={h} scope="col"
                                        className={`px-5 py-3 font-semibold border-b border-gray-200 ${h === 'Result' ? 'bg-gold-400/20' : ''}`}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {s.rows.map(([name, unit, method, target]) => {
                                const result = batch.results[s.title]?.[name]
                                return (
                                    <tr key={name} className="border-t border-gray-100 odd:bg-white even:bg-ivory-100/50">
                                        <th scope="row" className="px-5 py-3 font-semibold text-forest-900 align-top">{name}</th>
                                        {cols.slice(1).map(h =>
                                            h === 'Result' ? (
                                                <td key={h} className="px-5 py-3 align-top bg-gold-400/10"><ResultValue result={result} /></td>
                                            ) : (
                                                <td key={h} className={`px-5 py-3 align-top ${h === 'Method' || h === 'Explained' || h === 'Unit' ? 'text-sm text-gray-500' : 'text-gray-700'}`}>
                                                    {cellText(h, name, unit, method, target)}
                                                </td>
                                            )
                                        )}
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {note && <p className="px-4 sm:px-5 py-3 border-t border-gray-200 bg-ivory-100 text-sm text-gray-600">{note}</p>}
                {hasBatch && s.title === 'Refined: Physical and Chemical Analysis' && (
                    <p className="px-4 sm:px-5 py-3 border-t border-gray-200 bg-ivory-100 text-sm text-gray-600">
                        Every row on this batch conformed. Read each result against the specification on the same line.
                    </p>
                )}
            </div>
        </div>
    )
}

function Fact({ label, value }) {
    return (
        <div className="rounded-xl bg-white border border-gray-200 px-5 py-4">
            <dt className="text-sm text-gray-500 mb-1">{label}</dt>
            <dd className="font-semibold text-forest-900 text-lg leading-snug">{value}</dd>
        </div>
    )
}

export default function SheaButterCoa() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <header className="bg-ivory-100 border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-10 sm:pb-14">
                    <p className="font-body text-sm text-gray-500 mb-6">
                        <Link to="/" className="hover:text-forest-900">Home</Link> › <Link to="/quality-assurance" className="hover:text-forest-900">Quality</Link> › Certificate of Analysis
                    </p>
                    <span className="inline-block bg-forest-800 text-white text-xs font-semibold rounded-full px-3 py-1 mb-5">Quality</span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold text-forest-900 mb-5 max-w-3xl break-words">
                        Shea Butter Certificate of Analysis: Our Quality Specification
                    </h1>
                    <p className="font-body text-lg text-gray-600 max-w-2xl">
                        At {company.name}, we want you to know what to check before you buy. These are our target
                        limits, followed by a worked example with the measured results for one refined batch.
                    </p>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10 sm:space-y-14 font-body text-base sm:text-lg text-gray-700 leading-relaxed">
                <p className="max-w-3xl rounded-2xl border-l-4 border-gold-400 bg-ivory-100 p-6 text-forest-900">
                    A shea butter Certificate of Analysis sets each laboratory result beside the limit agreed for
                    it, including free fatty acid, peroxide value, moisture and melting point.
                </p>

                <nav aria-label="On this page" className="flex gap-2 text-sm overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
                    {jumpLinks.map(([label, title]) => (
                        <a key={title} href={`#${slug(title)}`}
                           className="shrink-0 rounded-full border border-gray-200 px-4 py-2 text-forest-900 hover:bg-forest-900 hover:text-white transition-colors">
                            {label}
                        </a>
                    ))}
                </nav>

                <div className="max-w-3xl">
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">What Our Certificate Shows</h2>
                    <p>
                        A Certificate of Analysis records the laboratory results for one particular batch, so a buyer
                        can compare them with the limits agreed for the order. The tests carried out depend on the
                        buyer’s requirements and the rules of the destination market.
                    </p>
                    <p className="mt-4 text-base text-gray-500">
                        The specification figures in the unrefined table are targets, not test results. Results are
                        reported separately for each batch.
                    </p>
                </div>

                <CoaTable
                    s={get('Unrefined Grade A: Main Parameters')}
                    caption="Our Grade A specification and the parameters we report for unrefined batches"
                />

                <section className="space-y-8">
                    <div className="max-w-3xl">
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest-900 mb-3">
                            Worked Example: Reading a Refined N-RBD Batch Certificate
                        </h2>
                        <p>
                            For our refined N-RBD shea butter, read the certificate one line at a time. Find the
                            test, note the limit agreed for it, then check that the laboratory’s result falls
                            within that limit. The certificate should also identify the batch, its manufacture
                            and analysis dates, its best-before date, the quantity and how it is packed.
                        </p>
                    </div>

                    {batch.number && (
                        <div>
                            <p className="font-semibold text-forest-900 mb-3">
                                Batch {batch.number}{batch.lab ? `, analysed by ${batch.lab}` : ''}
                            </p>
                            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 bg-ivory-100 rounded-2xl p-3 sm:p-4">
                                <Fact label="Manufactured" value={batch.manufacturedOn} />
                                <Fact label="Analysed" value={batch.analysedOn} />
                                <Fact label="Best before" value={batch.bestBefore} />
                                <Fact label="Quantity" value={batch.quantity} />
                                <div className="sm:col-span-2 lg:col-span-4">
                                    <Fact label="Packing" value={batch.packing} />
                                </div>
                            </dl>
                        </div>
                    )}

                    <CoaTable
                        s={get('Refined: Physical and Chemical Analysis')}
                        caption={batch.number ? `Physical and chemical analysis: batch ${batch.number}` : 'Physical and chemical analysis'}
                    />

                    <div className="grid gap-8 lg:grid-cols-2 items-start">
                        <CoaTable s={get('Refined: Fatty Acid Profile by GC')} />
                        <CoaTable s={get('Refined: Microbiology')} />
                    </div>

                    <CoaTable s={get('Refined: Heavy Metals and Contaminants')} />
                </section>

                <div className="rounded-2xl bg-forest-900 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                    <p className="font-display text-2xl font-bold max-w-xl">
                        Need the certificate for your own order?
                    </p>
                    <Link to="/contact" className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-white text-forest-900 px-7 py-3.5 rounded-full font-semibold hover:bg-ivory-100">
                        Request a Batch Certificate
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>

            <Footer />
        </div>
    )
}