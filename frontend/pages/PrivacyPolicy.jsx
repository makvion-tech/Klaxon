import { Link } from 'react-router-dom'
import Navbar from '../components/layouts/Navbar'
import Footer from '../components/layouts/Footer'
import PageHero from '../components/ui/PageHero'
import { company } from '../components/company'

// REQUIRED BEFORE PUBLISHING: fill these in with the company's real practice.
// Empty sections are hidden, so the policy is incomplete until they are filled.
const details = {
    lastUpdated: '', // date you publish, e.g. '1 December 2026'
    lawfulBasis: '', // legal ground for each use of data
    recipients: '', // hosting, database and email providers, and any transfer abroad (from the developer)
    retention: '', // how long enquiries and reviews are kept
    cookies: '', // cookies, analytics or browser storage used, including admin login
    ndpc: '', // NDPC registration and any Data Protection Officer. Leave empty until confirmed.
    privacyContact: '', // dedicated privacy address, once approved. Falls back to the main contact details.
}

export default function PrivacyPolicy() {
    const contact = [details.privacyContact || company.email, company.phone].filter(Boolean).join(' or ')

    const sections = [
        {
            title: 'Who We Are',
            body: `${company.legalName}, ${company.address}, is responsible for the personal information collected through this website.`,
        },
        {
            title: 'Information We Collect',
            body: 'We collect the information you enter in our forms:',
            list: [
                'Enquiry and quote forms: name, company (optional), country, business email, WhatsApp or telephone number (optional), product of interest, quantity, specifications, destination port, preferred Incoterm, comments, and any specification or RFQ file you attach.',
                'Review form: name, email address, rating, comment and the product reviewed.',
            ],
        },
        {
            title: 'How We Use It',
            body: 'We use enquiry details to respond to you and to handle your request, including preparing quotations. We use review details to check and publish reviews. An approved review is shown on the product page with your name, rating, comment and date.',
        },
        { title: 'Lawful Basis', body: details.lawfulBasis },
        {
            title: 'Marketing',
            body: 'Sending an enquiry does not subscribe you to marketing. We send marketing updates only if you tick the separate optional box on the form, and you can withdraw that consent at any time by contacting us.',
        },
        {
            title: 'Who Receives Your Information',
            body: `Only authorised staff responsible for customer relations, business development and website administration can see your enquiry. Where needed to carry out a transaction, relevant information may be shared with freight forwarders, shipping companies, inspection providers, customs agents and other service providers. We share only what the service needs. ${details.recipients}`.trim(),
        },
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
        { title: 'Data Protection Registration', body: details.ndpc },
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
                        To make a request, including a deletion request, use our{' '}
                        <Link to="/contact" className="text-forest-900 underline">contact form</Link>
                        {contact && `, contact us on ${contact},`} or write to us at {company.address}.
                    </p>
                </section>
            </article>

            <Footer />
        </div>
    )
}