import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { industries } from '../components/content'

export default function IndustriesWeServe() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Industries"
                title="Industries We Serve"
                text="Agricultural commodities and natural ingredients for four industries."
            />

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <ul className="grid md:grid-cols-2 gap-x-10 gap-y-12">
                    {industries.map(i => (
                        <li key={i.title} className="border-t-2 border-forest-900 pt-6">
                            <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">{i.title}</h2>
                            <p className="font-body text-gray-600 leading-relaxed">{i.text}</p>
                        </li>
                    ))}
                </ul>
                <Link
                    to="/products"
                    className="mt-12 inline-flex items-center gap-2 bg-forest-900 text-white px-7 py-3.5 rounded-full font-body font-semibold hover:bg-forest-800"
                >
                    Explore Our Products
                    <ArrowRight className="w-4 h-4" />
                </Link>
            </section>

            <Footer />
        </div>
    )
}