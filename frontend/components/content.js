import { Sprout, Shield, Users, Globe, Layers, Briefcase } from 'lucide-react'
import { company } from './company'

// Number from the company brief. Digits only, with country code, no + or spaces.
// You can also add `whatsapp: '4915213491691'` to company.js and it will be used instead.
export const whatsappNumber = company.whatsapp || '4915213491691'
export const whatsappLink = (text = 'Hello, I would like to make an enquiry.') =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`

export const productNames = [
    'Sesame Seeds', 'Shea Butter', 'Cocoa Products', 'Cashew', 'Hibiscus',
    'Cassava Products', 'Turmeric', 'Ginger', 'Garlic',
]

export const productRange = [
    { name: 'Sesame Seeds', variants: 'White, Brown, Black' },
    { name: 'Shea Butter', variants: 'Unrefined, Refined' },
    { name: 'Cocoa Products', variants: 'Cocoa butter. Beans and powder subject to confirmation.' },
    { name: 'Cashew', variants: 'Raw cashew nuts, Processed kernels' },
    { name: 'Hibiscus', variants: 'Dried petals' },
    { name: 'Cassava Products', variants: 'Chips, Flour' },
    { name: 'Turmeric', variants: 'Dried roots, Powder' },
    { name: 'Ginger', variants: 'Dried, Processed products' },
    { name: 'Garlic', variants: 'Garlic, Processed products through processing partners' },
]

export const coreCommodities = [
    'Sesame Seeds', 'Shea Butter', 'Cashew Kernels', 'Cocoa Butter', 'Ginger',
    'Garlic', 'Turmeric', 'Hibiscus', 'Cassava Products',
]

export const mission =
    'To connect African agricultural resources with global industries by delivering dependable commodity sourcing, quality-driven supply solutions and professional export services.'
export const vision =
    'To become a recognised and trusted international partner in agricultural commodity sourcing and natural ingredient supply, creating sustainable business relationships between African producers and global industries.'

export const coreValues = [
    'Integrity and transparency',
    'Quality and consistency',
    'Reliability and professionalism',
    'Strong business partnerships',
    'Responsible sourcing',
    'Customer satisfaction',
]

// Photos live in public/images/team/. Use a cropped portrait (about 4:5), face only.
// Do not use stock photographs for the management team.
export const team = [
    {
        name: 'Eni Fred Karl',
        role: 'Managing Director',
        photo: '/images/team/fred-eni.jpg',
        bio: 'Responsible for the company’s strategic leadership, business development, international trade coordination, corporate partnerships, commercial negotiations and overall business growth.',
    },
    {
        name: 'Pat Eke',
        role: 'Head of Procurement',
        photo: '/images/team/patience-eke.jpg',
        bio: 'Responsible for commodity sourcing, supplier relationships, procurement planning and supply coordination. Works with farmers, aggregators and processing partners so that procurement matches buyer specifications, quality requirements and agreed commercial terms.',
    },
    {
        name: 'Michaela Lang',
        role: 'Market Manager',
        photo: '/images/team/michaela-lang.jpg',
        bio: 'Responsible for market development, international customer engagement and commercial relationship management. Coordinates market opportunities, buyer enquiries and communication between international customers and the sourcing and supply operations.',
    },
]

export const whyUs = [
    { icon: Sprout, title: 'Strategic Sourcing', desc: 'Access to agricultural producers, aggregators and processing partners in Nigeria.' },
    { icon: Shield, title: 'Quality-Focused Supply', desc: 'Attention to product specifications, inspection and quality assurance.' },
    { icon: Users, title: 'Buyer-Oriented Solutions', desc: 'Sourcing arrangements developed around individual customer requirements.' },
    { icon: Globe, title: 'International Trade Coordination', desc: 'Support with commercial negotiations, documentation and shipping arrangements.' },
    { icon: Layers, title: 'Flexible Supply Partnerships', desc: 'Collaboration with producers and processors to meet different order requirements.' },
    { icon: Briefcase, title: 'Business Development Support', desc: 'Working with clients from initial product discussions through sourcing and supply development.' },
]

export const industries = [
    {
        title: 'Food and Beverage',
        text: 'Sesame seeds, cashew kernels, cocoa products, ginger, garlic, turmeric and other food ingredients.',
    },
    {
        title: 'Pharmaceutical',
        text: 'Natural raw materials and suitable agricultural ingredients for pharmaceutical and related manufacturing, subject to applicable regulatory and technical requirements.',
    },
    {
        title: 'Cosmetics and Personal Care',
        text: 'Shea butter, cocoa butter and other natural ingredients for skincare, cosmetics and personal care formulations.',
    },
    {
        title: 'Industrial Manufacturing',
        text: 'Agricultural raw materials and processed ingredients for manufacturing and industrial applications.',
    },
]

export const exportSteps = [
    { title: 'Buyer Enquiry', text: 'We learn the buyer’s product requirements, destination market, quantity and specifications.' },
    { title: 'Product Sourcing', text: 'We identify suitable farmers, aggregators and processing partners.' },
    { title: 'Specification Alignment', text: 'We work with suppliers to meet the quality and technical specifications the buyer requires.' },
    { title: 'Sampling', text: 'Where required, we arrange product samples for the buyer to evaluate and approve.' },
    { title: 'Commercial Quotation', text: 'We provide a quotation covering price, quantity, packaging, delivery terms and payment arrangements.' },
    { title: 'Procurement and Processing', text: 'We coordinate procurement, sorting, cleaning and processing where applicable.' },
    { title: 'Quality Inspection', text: 'We coordinate quality checks, laboratory testing and independent third-party inspection where required.' },
    { title: 'Packaging and Documentation', text: 'We arrange suitable packaging, labelling and export documentation.' },
    { title: 'Shipping and Logistics', text: 'We coordinate cargo booking, customs procedures and international shipping through logistics partners.' },
    { title: 'Shipment Updates', text: 'We provide shipping documents and available cargo tracking information to the buyer.' },
]

export const qaChecks = [
    'Moisture content',
    'Purity and foreign matter',
    'Colour, appearance and odour',
    'Oil content',
    'Free fatty acid (FFA), where applicable',
    'Microbiological parameters',
    'Aflatoxin and pesticide residue testing, where applicable',
    'Packaging integrity and storage conditions',
]

export const packagingOptions = [
    '25 kg woven polypropylene bags',
    '50 kg woven polypropylene bags',
    'Food-grade packaging',
    'Plastic buckets for shea butter',
    'Bulk industrial packaging',
    'Custom packaging and private labelling',
]

export const documents = [
    'Commercial Invoice',
    'Packing List',
    'Certificate of Origin',
    'Phytosanitary Certificate, where applicable',
    'Certificate of Analysis (COA)',
    'Bill of Lading',
    'Fumigation Certificate, where required',
    'Inspection and weight certificates',
    'Customs export documentation',
    'Other destination-specific regulatory documents',
]

export const incoterms = [
    { code: 'FOB', name: 'Free on Board' },
    { code: 'CFR', name: 'Cost and Freight' },
    { code: 'CIF', name: 'Cost, Insurance and Freight' },
]