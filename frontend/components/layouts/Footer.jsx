import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import { company } from '../company'

const products = ['Sesame Seed', 'Shea Butter', 'Cashew Nuts', 'Cocoa Beans', 'Hibiscus', 'Cassava Flour', 'Turmeric']

const links = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Us' },
    { to: '/products', label: 'Products' },
    { to: '/how-we-export', label: 'How We Export' },
    { to: '/contact', label: 'Contact Us' },
    { to: '/privacy-policy', label: 'Privacy Policy' },
]

const linkClass = 'font-body text-sm text-white/75 hover:text-gold-400 transition-colors'

export default function Footer() {
    return (
        <footer className="bg-forest-950 text-white border-t-4 border-gold-400">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 py-14">
                    <div>
                        <div className="flex items-center gap-3 mb-5">
                            <img src="/logo.jpeg" alt="" className="w-10 h-10 rounded-full object-cover" />
                            <span className="font-display font-bold text-lg">{company.name}</span>
                        </div>
                        <p className="font-body text-sm text-white/75 leading-relaxed mb-5">
                            An agricultural commodities business based in Aba, Abia State, established in February 2020.
                        </p>
                        {company.socials.length > 0 && (
                            <div className="flex gap-4">
                                {company.socials.map(s => (
                                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                                        {s.label}
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <h2 className="font-display font-semibold mb-4">Our Products</h2>
                        <ul className="space-y-3">
                            {products.map(p => (
                                <li key={p}><Link to="/products" className={linkClass}>{p}</Link></li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="font-display font-semibold mb-4">Company</h2>
                        <ul className="space-y-3">
                            {links.map(l => (
                                <li key={l.to}><Link to={l.to} className={linkClass}>{l.label}</Link></li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="font-display font-semibold mb-4">Get In Touch</h2>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <MapPin className="w-4 h-4 mt-1 shrink-0 text-gold-400" />
                                <span className="font-body text-sm text-white/75">{company.address}</span>
                            </li>
                            {company.phone && (
                                <li className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 shrink-0 text-gold-400" />
                                    <a href={`tel:${company.phone.replace(/\s/g, '')}`} className={linkClass}>{company.phone}</a>
                                </li>
                            )}
                            {company.email && (
                                <li className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 shrink-0 text-gold-400" />
                                    <a href={`mailto:${company.email}`} className={`${linkClass} break-all`}>{company.email}</a>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                <p className="border-t border-white/15 py-6 font-body text-xs text-white/60">
                    © {new Date().getFullYear()} {company.legalName}. All rights reserved.
                </p>
            </div>
        </footer>
    )
}