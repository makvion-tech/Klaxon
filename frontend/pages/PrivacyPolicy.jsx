import { Link } from 'react-router-dom'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { company } from '../components/company'

// REQUIRED BEFORE PUBLISHING: fill in all of these with the company's real practice.
// Empty sections are hidden, so the policy is incomplete until they are filled.
const details = {
    lastUpdated: '', // date you publish, e.g. '1 December 2026'
    lawfulBasis: '', // legal ground for each use of data
    recipients: '', // who receives data: staff, hosting, database, email providers; any transfer abroad
    retention: '', // how long enquiries and reviews are kept
    cookies: '', // cookies, analytics or browser storage used, including admin login
}

export default function PrivacyPolicy() {
    const contact = [company.email, company.phone].filter(Boolean).join(' or ')

    const sections = [
        {
            title: 'Who We Are',
            body: `${company.legalName}, ${company.address}, is responsible for the personal information collected through this website.`,
        },
        {
            title: 'Information We Collect',
            body: 'We collect the information you enter in our forms:',
            list: [
                'Contact form: name, email address, company (optional) and message.',
                'Product quote form: name, email address, company (optional), country, quantity (optional), message and the product you are asking about.',
                'Review form: name, email address, rating, comment and the product reviewed.',
            ],
        },
        {
            title: 'How We Use It',
            body: 'We use enquiry details to respond to you and to handle your request. We use review details to check and publish reviews. An approved review is shown on the product page with your name, rating, comment and date.',
        },
        { title: 'Lawful Basis', body: details.lawfulBasis },
        { title: 'Who Receives Your Information', body: details.recipients },
        { title: 'How Long We Keep It', body: details.retention },
        { title: 'Cookies and Browser Storage', body: details.cookies },
        {
            title: 'Your Rights',
            body: 'Under the Nigeria Data Protection Act 2023, your rights include the following, subject to the conditions in the law:',
            list: [
                'Ask whether we process your information, and get access to it or a copy.',
                'Ask us to correct or delete it.',
                'Ask us to restrict how it is used.',
                'Object to its use, including for direct marketing.',
                'Withdraw consent at any time where we rely on your consent.',
                'Complain to the Nigeria Data Protection Commission.',
            ],
        },
    ].filter(s => s.body)

    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <PageHero
                label="Your Information"
                title="Privacy Policy"
                text="How information entered on this website is collected and used."
            />

            <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-10 font-body text-gray-700 leading-relaxed">
                {details.lastUpdated && <p className="text-sm">Last updated: {details.lastUpdated}</p>}

                {sections.map(s => (
                    <section key={s.title}>
                        <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">{s.title}</h2>
                        <p>{s.body}</p>
                        {s.list && (
                            <ul className="list-disc pl-5 mt-3 space-y-2">
                                {s.list.map(item => <li key={item}>{item}</li>)}
                            </ul>
                        )}
                    </section>
                ))}

                <section>
                    <h2 className="font-display text-2xl font-bold text-forest-900 mb-3">Contact Us About Privacy</h2>
                    <p>
                        To make a request, use our{' '}
                        <Link to="/contact" className="text-forest-900 underline">contact form</Link>
                        {contact && `, contact us on ${contact},`} or write to us at {company.address}.
                    </p>
                </section>
            </article>

            <Footer />
        </div>
    )
}