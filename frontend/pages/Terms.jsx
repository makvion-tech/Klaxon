import { Link } from 'react-router-dom'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { company } from '../components/company'

// REQUIRED BEFORE PUBLISHING: the company brief gave no terms text, so this is a cautious general draft.
// Have a lawyer review it, and fill in governingLaw and lastUpdated. Empty values are hidden.
const details = {
    lastUpdated: '',
    governingLaw: '', // e.g. the law and courts that apply to disputes
}

export default function Terms() {
    const sections = [
        {
            title: 'About This Website',
            body: `This website is operated by ${company.legalName}, ${company.address}. By using it you agree to these terms.`,
        },
        {
            title: 'Information on This Website',
            body: 'Product descriptions, specifications, grades, availability and supply capacities are given for general information. They are confirmed for each order in a written quotation, and may change without notice.',
        },
        {
            title: 'Enquiries and Quotations',
            body: 'Sending an enquiry or quotation request does not create a contract. A sale is binding only when both sides have agreed the product, quantity, price, delivery terms, payment terms and timing in writing.',
        },
        {
            title: 'Samples, Shipping and Documents',
            body: 'Samples, delivery times, shipping arrangements and export documents depend on availability, inspection, regulatory requirements and logistics partners, and are set out in each quotation.',
        },
        {
            title: 'Reviews and Submitted Content',
            body: 'Reviews are checked before they are published. We may decline or remove a review that is false, abusive or unrelated to the product. You must not submit material you have no right to share.',
        },
        {
            title: 'Intellectual Property',
            body: `The text, logo, photographs and design of this website belong to ${company.legalName} or are used with permission. You may not copy or reuse them without written permission.`,
        },
        {
            title: 'Limits of Liability',
            body: 'We take care to keep this website accurate, but we do not guarantee that it is complete, current or free from error. To the extent the law allows, we are not liable for loss arising from reliance on the website alone. Your rights under the terms of any written contract with us are not affected.',
        },
        { title: 'Governing Law', body: details.governingLaw },
    ].filter(s => s.body)

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero label="Legal" title="Terms and Conditions" text="The terms for using this website and sending us enquiries." />
            <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-10 font-body text-gray-700 leading-relaxed">
                {details.lastUpdated && <p className="text-sm">Last updated: {details.lastUpdated}</p>}
                {sections.map(s => (
                    <section key={s.title}>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">{s.title}</h2>
                        <p>{s.body}</p>
                    </section>
                ))}
                <p>
                    How we handle personal information is explained in our{' '}
                    <Link to="/privacy-policy" className="text-forest-900 underline">Privacy Policy</Link>.
                </p>
            </article>
            <Footer />
        </div>
    )
}