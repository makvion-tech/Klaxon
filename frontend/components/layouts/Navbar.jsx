import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, ArrowRight } from 'lucide-react'
import { company } from '../company'

const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Us' },
    { to: '/products', label: 'Products' },
    { to: '/how-we-export', label: 'How We Export' },
    { to: '/quality-assurance', label: 'Quality' },
    { to: '/contact', label: 'Contact Us' },
]

// Pages with a picture at the top, where the navbar can start transparent
const heroPages = ['/', '/about', '/products', '/how-we-export', '/contact', '/privacy-policy']

export default function Navbar() {
    const [open, setOpen] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const { pathname } = useLocation()

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20)
        onScroll()
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    useEffect(() => {
        setOpen(false)
    }, [pathname])

    const solid = scrolled || open || !heroPages.includes(pathname)

    return (
        <nav className={`fixed top-0 inset-x-0 z-50 transition-colors ${solid ? 'bg-forest-950 shadow-md' : 'bg-transparent'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-3">
                    <img src="/logo.jpeg" alt="" className="w-10 h-10 rounded-full object-cover" />
                    <span className="font-display font-bold text-lg sm:text-xl text-white">{company.name}</span>
                </Link>

                <div className="hidden lg:flex items-center gap-8">
                    {navLinks.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.to === '/'}
                            className={({ isActive }) =>
                                `font-body text-sm font-semibold text-white pb-1 border-b-2 transition-colors ${isActive ? 'border-gold-400' : 'border-transparent hover:border-white/60'}`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </div>

                <Link
                    to="/contact"
                    className="hidden lg:inline-flex items-center gap-3 bg-forest-800 text-white text-sm font-semibold pl-5 pr-2.5 py-2.5 rounded-full hover:bg-forest-700 transition-colors"
                >
                    Request a Quote
                    <span className="w-6 h-6 rounded-full bg-gold-400 flex items-center justify-center">
                        <ArrowRight className="w-3.5 h-3.5 text-forest-950" />
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    className="lg:hidden p-2 text-white"
                >
                    {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {open && (
                <div className="lg:hidden border-t border-white/15 px-4 py-4 space-y-1">
                    {navLinks.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.to === '/'}
                            className={({ isActive }) =>
                                `block px-4 py-3 rounded-lg text-sm font-semibold text-white ${isActive ? 'bg-forest-800' : ''}`
                            }
                        >
                            {link.label}
                        </NavLink>
                    ))}
                    <Link to="/contact" className="block text-center bg-gold-400 text-forest-950 px-4 py-3 rounded-full text-sm font-semibold">
                        Request a Quote
                    </Link>
                </div>
            )}
        </nav>
    )
}