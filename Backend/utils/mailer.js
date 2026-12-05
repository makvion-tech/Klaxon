// Save as: utils/mailer.js (backend)
const { Resend } = require('resend');

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const labels = {
    name: 'Full name', company: 'Company', email: 'Email', phone: 'WhatsApp / Telephone',
    country: 'Country', product: 'Product', quantity: 'Quantity', port: 'Destination port',
    incoterm: 'Incoterm', specifications: 'Specifications', message: 'Comments',
    marketingConsent: 'Marketing consent',
};

const sendInquiryEmail = async (fields, file) => {
    if (!resend) throw new Error('RESEND_API_KEY is not set');

    const text = Object.entries(labels)
        .map(([key, label]) => {
            const value = key === 'marketingConsent' ? (fields[key] ? 'Yes' : 'No') : fields[key];
            return `${label}: ${value || '-'}`;
        })
        .join('\n');

    // Resend returns errors instead of throwing them
    const { error } = await resend.emails.send({
        from: process.env.MAIL_FROM,
        to: process.env.NOTIFY_EMAIL,
        replyTo: fields.email,
        subject: `New enquiry: ${fields.product} from ${fields.name}`.replace(/[\r\n]+/g, ' '),
        text,
        attachments: file ? [{ filename: file.originalname, content: file.buffer }] : undefined,
    });
    if (error) throw new Error(error.message);
};

module.exports = { sendInquiryEmail };