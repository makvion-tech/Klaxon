import { Link } from 'react-router-dom'
import { MapPin, CalendarDays, ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { company } from '../components/company'
import { mission, vision, coreValues, team, productRange } from '../components/content'

const initials = name => name.split(' ').map(w => w[0]).slice(0, 2).join('')

export default function About() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="About Us"
                title={`About ${company.name}`}
                text="A Nigerian agro-commodity sourcing, supply and export company."
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid lg:grid-cols-5 gap-10 items-start">
                <div className="lg:col-span-3">
                    <h2 className="font-display text-3xl font-bold text-forest-900 mb-5">Who We Are</h2>
                    <div className="space-y-4 font-body text-gray-600 text-lg leading-relaxed">
                        <p>
                            {company.legalName} connects agricultural producers, processors and international buyers.
                            We source and supply agricultural raw materials and processed natural ingredients to
                            companies in the food, pharmaceutical, cosmetics and manufacturing industries.
                        </p>
                        <p>
                            Our work covers product sourcing, supplier coordination, procurement, quality assurance,
                            product specifications, packaging, export documentation and international shipping arrangements.
                        </p>
                        <p>
                            We were established in February 2020 to build a business around commodity sourcing, supply and
                            international trade, and have since focused on agricultural commodities and natural ingredients.
                        </p>
                        <p>
                            We are developing buyer relationships across Europe, Asia and other international markets,
                            including Germany, Poland and China.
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
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10">
                    <div className="border-t-2 border-forest-900 pt-6">
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Our Mission</h2>
                        <p className="font-body text-gray-700 leading-relaxed">{mission}</p>
                    </div>
                    <div className="border-t-2 border-forest-900 pt-6">
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Our Vision</h2>
                        <p className="font-body text-gray-700 leading-relaxed">{vision}</p>
                    </div>
                </div>
            </section>

            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="font-display text-3xl font-bold text-forest-900 mb-8">Our Core Values</h2>
                    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 font-body text-gray-700">
                        {coreValues.map(v => (
                            <li key={v} className="border-l-4 border-gold-400 pl-4 py-1">{v}</li>
                        ))}
                    </ul>
                </div>
            </section>

            <section id="team" className="bg-ivory-100 py-16 scroll-mt-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="font-display text-3xl font-bold text-forest-900 mb-10">Our Team</h2>
                    <ul className="grid md:grid-cols-3 gap-10">
                        {team.map(m => (
                            <li key={m.name}>
                                {m.photo ? (
                                    <img src={m.photo} alt={m.name} className="w-full aspect-[4/5] object-cover rounded-2xl mb-5" />
                                ) : (
                                    // Placeholder until the real photograph is supplied
                                    <div
                                        role="img"
                                        aria-label={`Photograph of ${m.name} to be added`}
                                        className="w-full aspect-[4/5] rounded-2xl mb-5 bg-forest-900 flex items-center justify-center font-display text-5xl font-bold text-gold-400"
                                    >
                                        {initials(m.name)}
                                    </div>
                                )}
                                <h3 className="font-display text-xl font-bold text-forest-900">{m.name}</h3>
                                <p className="font-body text-sm font-semibold text-gold-600 mb-3">{m.role}</p>
                                <p className="font-body text-gray-600 text-sm leading-relaxed">{m.bio}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* NEW: registered company */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
                    <div>
                        <h2 className="font-display text-3xl font-bold text-forest-900 mb-4">Registered Company</h2>
                        <p className="font-body text-gray-600 leading-relaxed">
                            {company.legalName} is registered with the Corporate Affairs Commission of Nigeria
                            (RC 1662390) and was incorporated on 26 February 2020.
                        </p>
                    </div>
                    <img
                        src="/images/documents/cac-certificate.jpg"
                        alt="Certificate of Incorporation, Klaxon Ford Resources Limited, RC 1662390"
                        loading="lazy"
                        className="w-full max-w-sm mx-auto rounded-2xl border border-gray-200 shadow-sm"
                    />
                </div>
            </section>

            <section className="bg-ivory-100 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="font-display text-3xl font-bold text-forest-900 mb-8">Our Product Range</h2>
                    <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
                        {productRange.map(p => (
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