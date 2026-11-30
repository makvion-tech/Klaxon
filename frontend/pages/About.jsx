import { Link } from 'react-router-dom'
import { MapPin, CalendarDays, ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { company } from '../components/company'

const products = [
    { name: 'Sesame Seed', variants: 'White, Brown, Black' },
    { name: 'Shea Butter', variants: 'Unrefined, Refined' },
    { name: 'Cocoa Products', variants: 'Beans, Powder, Butter' },
    { name: 'Cashew', variants: 'Raw Cashew Nuts (RCN), Processed' },
    { name: 'Hibiscus', variants: 'Dried Petals' },
    { name: 'Cassava', variants: 'Chips, Flour' },
    { name: 'Turmeric', variants: 'Dried Root, Powder' },
]

export default function About() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="About Us"
                title={`About ${company.name}`}
                text="An agricultural commodities business based in Aba, Abia State."
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-5 gap-10 items-start">
                <div className="lg:col-span-3">
                    <h2 className="font-display text-3xl font-bold text-forest-900 mb-5">Who We Are</h2>
                    <div className="space-y-4 font-body text-gray-600 text-lg leading-relaxed">
                        <p>
                            {company.legalName} was founded in February 2020 and is based in Aba,
                            Abia State, Nigeria.
                        </p>
                        <p>
                            We deal in agricultural commodities for export. Our range includes sesame
                            seed, shea butter, cocoa products, cashew, hibiscus, cassava and turmeric.
                        </p>
                    </div>
                </div>

                <dl className="lg:col-span-2 bg-gold-400 rounded-2xl p-8 space-y-6 font-body text-forest-950">
                    <div className="flex gap-4">
                        <CalendarDays className="w-6 h-6 shrink-0" />
                        <div>
                            <dt className="font-semibold">Founded</dt>
                            <dd>February 2020</dd>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <MapPin className="w-6 h-6 shrink-0" />
                        <div>
                            <dt className="font-semibold">Address</dt>
                            <dd>{company.address}</dd>
                        </div>
                    </div>
                </dl>
            </section>

            <section className="bg-ivory-100 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="font-display text-3xl font-bold text-forest-900 mb-8">Our Product Range</h2>
                    <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
                        {products.map(p => (
                            <li key={p.name} className="border-t-2 border-forest-900 pt-4">
                                <h3 className="font-display font-semibold text-lg text-forest-900 mb-1">{p.name}</h3>
                                <p className="font-body text-sm text-gray-600">{p.variants}</p>
                            </li>
                        ))}
                    </ul>
                    <Link
                        to="/contact"
                        className="mt-10 inline-flex items-center gap-2 bg-forest-900 text-white px-7 py-3.5 rounded-full font-body font-semibold hover:bg-forest-800"
                    >
                        Contact Us
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    )
}