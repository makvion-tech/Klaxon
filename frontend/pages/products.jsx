import { useEffect, useState } from 'react'
import { Search, X, ChevronDown } from 'lucide-react'

import ProductCard from '../components/ui/ProductCard'
import { ProductSkeleton } from '../components/ui/Skeleton'
import PageHero from '../components/ui/PageHero'
import api from '../src/utils/api'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'

const gridClass = 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
const pageButton =
    'px-4 py-2 rounded-full border border-gray-300 text-sm font-semibold text-forest-900 hover:border-forest-900 disabled:opacity-40 disabled:cursor-not-allowed'

export default function Products() {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('') // text in the box
    const [query, setQuery] = useState({ search: '', category: '', page: 1 }) // applied filters
    const [pagination, setPagination] = useState({})

    useEffect(() => {
        api.get('/categories')
            .then(res => setCategories(res.data?.data ?? []))
            .catch(() => setCategories([]))
    }, [])

    useEffect(() => {
        let ignore = false // stops an older, slower request replacing newer results
        setLoading(true)
        const params = new URLSearchParams({ page: query.page, limit: 12 })
        if (query.search) params.set('search', query.search)
        if (query.category) params.set('category', query.category)

        api.get(`/products?${params}`)
            .then(res => {
                if (ignore) return
                setProducts(res.data?.data ?? [])
                setPagination(res.data?.pagination ?? {})
            })
            .catch(err => {
                if (ignore) return
                console.error(err)
                setProducts([])
                setPagination({})
            })
            .finally(() => {
                if (!ignore) setLoading(false)
            })

        return () => { ignore = true }
    }, [query])

    const applyFilter = changes => setQuery(q => ({ ...q, page: 1, ...changes }))

    const handleSearch = e => {
        e.preventDefault()
        applyFilter({ search: search.trim() })
    }

    const clearSearch = () => {
        setSearch('')
        applyFilter({ search: '' })
    }

    const goTo = page => setQuery(q => ({ ...q, page }))

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Our Catalogue"
                title="Agricultural Products"
                text="Browse our commodities and request a quote for the one you need."
            />

            <div className="bg-ivory-100 border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row gap-4">
                    <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                aria-label="Search products"
                                placeholder="Search products"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="w-full pl-11 pr-10 py-3 rounded-full border border-gray-300 bg-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
                            />
                            {(search || query.search) && (
                                <button type="button" onClick={clearSearch} aria-label="Clear search" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                        <button type="submit" className="bg-forest-900 text-white px-6 rounded-full text-sm font-semibold hover:bg-forest-800">
                            Search
                        </button>
                    </form>

                    <div className="relative">
                        <select
                            aria-label="Category"
                            value={query.category}
                            onChange={e => applyFilter({ category: e.target.value })}
                            className="w-full appearance-none pl-5 pr-11 py-3 rounded-full border border-gray-300 bg-white font-body text-sm text-forest-950 focus:outline-none focus:ring-2 focus:ring-forest-800"
                        >
                            <option value="">All Categories</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.slug}>{c.name}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                    </div>
                </div>
            </div>

            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                {loading ? (
                    <div className={gridClass}>
                        {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-20">
                        <h2 className="font-display text-xl font-semibold text-forest-900 mb-2">No products found</h2>
                        <p className="font-body text-gray-600">Try a different search or category.</p>
                    </div>
                ) : (
                    <>
                        <p className="font-body text-sm text-gray-600 mb-6">
                            Showing {products.length} of {pagination.total ?? products.length} products
                        </p>
                        <div className={gridClass}>
                            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                        </div>

                        {pagination.pages > 1 && (
                            <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
                                <button onClick={() => goTo(query.page - 1)} disabled={query.page === 1} className={pageButton}>
                                    Previous
                                </button>
                                {[...Array(pagination.pages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => goTo(i + 1)}
                                        className={`w-10 h-10 rounded-full text-sm font-semibold ${query.page === i + 1 ? 'bg-forest-900 text-white' : 'border border-gray-300 text-forest-900'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button onClick={() => goTo(query.page + 1)} disabled={query.page >= pagination.pages} className={pageButton}>
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>

            <Footer />
        </div>
    )
}