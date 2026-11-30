import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin, Shield, Truck, Package, Sprout } from 'lucide-react'

import ProductCard from '../components/ui/ProductCard'
import { ProductSkeleton } from '../components/ui/Skeleton'
import api from '../src/utils/api'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import { company, HERO_IMAGE } from '../components/company'

const process = ['Farm Sourcing', 'Quality Checks', 'Packaging', 'Port Delivery']

const features = [
    {
        icon: Sprout,
        title: 'Careful Sourcing',
        desc: 'We source agricultural commodities with attention to the needs of each order.',
    },
    {
        icon: Shield,
        title: 'Quality Checks',
        desc: 'Produce is checked before it is prepared for shipment.',
    },
    {
        icon: Package,
        title: 'Custom Packaging',
        desc: 'Packaging options suited to your product and market requirements.',
    },
    {
        icon: Truck,
        title: 'Export Logistics',
        desc: 'Support with documentation and delivery from the farm to the port.',
    },
]

export default function Home() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        api.get('/products?featured=true&limit=6')
            .then(res => {
                const data = res?.data?.data ?? res?.data ?? []
                setProducts(Array.isArray(data) ? data : [])
            })
            .catch(err => {
                console.error(err)
                setProducts([])
            })
            .finally(() => setLoading(false))
    }, [])

    return (
        <div className="min-h-screen bg-white">
            <Navbar />

            {/* HERO */}
            <section
                className="relative flex items-center min-h-[640px] lg:min-h-[88vh] bg-forest-950 bg-cover bg-[position:70%_center] lg:bg-center"
                style={{ backgroundImage: `url(${HERO_IMAGE})` }}
            >
                {/* Darkens the photo so the text is readable */}
                <div className="absolute inset-0 bg-forest-950/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-forest-950/95 lg:via-forest-950/60 lg:to-transparent" />

                <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
                    <div className="max-w-xl">
                        <p className="inline-block border border-gold-400 text-gold-400 rounded-full px-4 py-1.5 font-body text-sm mb-6">
                            Agricultural exports from Nigeria
                        </p>

                        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                            Quality Farm Produce for Global Markets
                        </h1>

                        <p className="font-body text-white/90 text-lg leading-relaxed mb-9 max-w-lg">
                            We connect international buyers with West African agricultural
                            commodities, from farm sourcing to port delivery.
                        </p>

                        <div className="flex flex-wrap items-center gap-4">
                            <Link
                                to="/products"
                                className="inline-flex items-center gap-3 bg-forest-800 text-white pl-6 pr-3 py-3 rounded-full font-body font-semibold hover:bg-forest-700 transition-colors"
                            >
                                View Our Products
                                <span className="w-7 h-7 rounded-full bg-gold-400 flex items-center justify-center">
                                    <ArrowRight className="w-4 h-4 text-forest-950" />
                                </span>
                            </Link>
                            <Link
                                to="/contact"
                                className="inline-flex items-center border border-white/50 text-white px-6 py-3.5 rounded-full font-body font-semibold hover:bg-white hover:text-forest-950 transition-colors"
                            >
                                Request a Quote
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTACT AND PROCESS BAND */}
            <section className="bg-forest-900">
                <div className="grid lg:grid-cols-[45%_55%]">
                    <div className="bg-gold-400 px-4 sm:px-8 py-8 lg:py-10 lg:[clip-path:polygon(0_0,86%_0,100%_100%,0_100%)]">
                        <div className="lg:ml-auto lg:max-w-md lg:mr-24">
                            <h2 className="font-display text-2xl font-bold text-forest-950 mb-4">
                                For enquiries, please contact us
                            </h2>
                            <address className="flex items-start gap-3 not-italic font-body text-sm text-forest-950 mb-4">
                                <MapPin className="w-5 h-5 shrink-0" />
                                <span>{company.address}</span>
                            </address>
                            <Link
                                to="/contact"
                                className="inline-flex items-center gap-2 font-body font-semibold text-forest-950 underline underline-offset-4"
                            >
                                Send us a message
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                    <ol className="grid grid-cols-2 sm:grid-cols-4 gap-6 content-center px-4 sm:px-8 py-8">
                        {process.map(step => (
                            <li
                                key={step}
                                className="border-t border-white/30 pt-3 font-body font-semibold text-white"
                            >
                                {step}
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* WHY CHOOSE US */}
            <section className="py-20 bg-ivory-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mb-12">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900 mb-4">
                            Why Work With Us
                        </h2>
                        <p className="font-body text-gray-600 text-lg leading-relaxed">
                            Established in February 2020 and based in Aba, Abia State, we
                            supply agricultural commodities to buyers beyond Nigeria.
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
                        {features.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="border-t-2 border-forest-900 pt-6">
                                <Icon className="w-7 h-7 text-forest-900 mb-4" />
                                <h3 className="font-display font-semibold text-forest-900 text-lg mb-2">
                                    {title}
                                </h3>
                                <p className="font-body text-gray-600 text-sm leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FEATURED PRODUCTS */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-forest-900">
                            Featured Products
                        </h2>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 font-body font-semibold text-forest-900 hover:underline underline-offset-4"
                        >
                            View all products
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {!loading && products.length === 0 ? (
                        <p className="font-body text-gray-600">
                            Please visit our products page or contact us about the commodity you need.
                        </p>
                    ) : (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {loading
                                ? [...Array(6)].map((_, i) => <ProductSkeleton key={i} />)
                                : products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                        </div>
                    )}
                </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="py-16 bg-forest-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div className="max-w-2xl">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
                            Looking for a Reliable Supplier?
                        </h2>
                        <p className="font-body text-white/85 text-lg">
                            Tell us the product, quantity and destination you have in mind.
                        </p>
                    </div>
                    <Link
                        to="/contact"
                        className="self-start lg:self-auto inline-flex items-center gap-2 bg-gold-400 text-forest-950 px-7 py-3.5 rounded-full font-body font-semibold hover:bg-gold-500 transition-colors"
                    >
                        Start Your Enquiry
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    )
}