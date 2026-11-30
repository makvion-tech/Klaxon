import { HERO_IMAGE } from '../company'

export default function PageHero({ label, title, text }) {
    return (
        <section
            className="relative bg-forest-950 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        >
            <div className="absolute inset-0 bg-forest-950/70" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-36 pb-20">
                <p className="inline-block border border-gold-400 text-gold-400 rounded-full px-4 py-1.5 font-body text-sm mb-5">
                    {label}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight mb-4 max-w-2xl">
                    {title}
                </h1>
                <p className="font-body text-white/90 text-lg leading-relaxed max-w-xl">{text}</p>
            </div>
        </section>
    )
}