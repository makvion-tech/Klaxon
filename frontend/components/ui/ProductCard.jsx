import { Link } from 'react-router-dom'
import { Star, Package } from 'lucide-react'

// Still exported because ProductDetail uses it for customer reviews.
const StarRating = ({ rating, size = 'sm' }) => {
    const s = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
                <Star
                    key={i}
                    className={`${s} ${i <= rating ? 'text-gold-500 fill-gold-500' : 'text-gray-200 fill-gray-200'}`}
                />
            ))}
        </div>
    )
}

// Shea butter comes in two grades, so its card details are set here.
const sheaFacts = { origin: 'Nigeria', grade: 'Unrefined Grade A, Refined N-RBD', minOrder: '1 ton' }

export default function ProductCard({ product }) {
    const { name, slug, description, imageUrl, category, isFeatured, isAvailable } = product
    const isShea = /shea/i.test(slug || name || '')
    const { origin, grade, minOrder } = isShea ? sheaFacts : product

    const facts = [
        ['Origin', origin],
        ['Grade', grade],
        ['Min. order', minOrder],
    ].filter(([, value]) => value)

    return (
        <Link
            to={`/products/${slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition-colors hover:border-forest-900"
        >
            <div className="aspect-[4/3] overflow-hidden bg-ivory-100">
                {imageUrl ? (
                    <img src={imageUrl} alt={name} loading="lazy" className="h-full w-full object-cover" />
                ) : (
                    <div className="flex h-full w-full items-center justify-center">
                        <Package className="h-12 w-12 text-gray-300" />
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs font-body font-semibold uppercase tracking-wider">
                    <span className="text-gray-500">{category?.name}</span>
                    {!isAvailable ? (
                        <span className="text-red-700">Unavailable</span>
                    ) : isFeatured ? (
                        <span className="text-gold-600">Featured</span>
                    ) : null}
                </div>

                <h3 className="font-display text-lg font-semibold text-forest-900 mb-2">{name}</h3>
                <p className="font-body text-sm leading-relaxed text-gray-600 line-clamp-2 mb-4">{description}</p>

                {facts.length > 0 && (
                    <dl className="mt-auto divide-y divide-gray-100 border-t border-gray-100 font-body text-sm">
                        {facts.map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4 py-2">
                                <dt className="text-gray-500">{label}</dt>
                                <dd className="text-right font-medium text-forest-900">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}

                <span className="mt-4 font-body text-sm font-semibold text-forest-900 underline-offset-4 group-hover:underline">
                    View details and certificates
                </span>
            </div>
        </Link>
    )
}

export { StarRating }