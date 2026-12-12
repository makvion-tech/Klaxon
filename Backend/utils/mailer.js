const { Resend } = require('resend');

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const labels = {
    name: 'Full name', company: 'Company', email: 'Email', phone: 'WhatsApp / Telephone',
    country: 'Country', product: 'Product', quantity: 'Quantity', port: 'Destination port',
    incoterm: 'Incoterm', specifications: 'Specifications', message: 'Comments',
    marketingConsent: 'Marketing consent',
};

const oneLine = s => String(s || '').replace(/[\r\n]+/g, ' ');

const send = async payload => {
    if (!resend) throw new Error('RESEND_API_KEY is not set');
    // Resend returns errors instead of throwing them
    const { error } = await resend.emails.send(payload);
    if (error) throw new Error(error.message);
};

// To your team
const sendInquiryEmail = async (fields, file, requestLabel = 'Enquiry') => {
    const text = Object.entries(labels)
        .map(([key, label]) => {
            const value = key === 'marketingConsent' ? (fields[key] ? 'Yes' : 'No') : fields[key];
            return `${label}: ${value || '-'}`;
        })
        .join('\n');

    await send({
        from: process.env.MAIL_FROM,
        to: process.env.NOTIFY_EMAIL,
        replyTo: fields.email,
        subject: oneLine(`${requestLabel}: ${fields.product} from ${fields.name}`),
        text,
        attachments: file ? [{ filename: file.originalname, content: file.buffer }] : undefined,
    });
};

// To the visitor
const sendConfirmationEmail = async (fields, isCoa = false) => {
    const next = isCoa
        ? 'We will email you the Certificate of Analysis as a PDF.'
        : 'Our export team will reply with a quotation within 24 hours.';

    await send({
        from: process.env.MAIL_FROM,
        to: fields.email,
        replyTo: process.env.NOTIFY_EMAIL,
        subject: oneLine(`We received your request about ${fields.product}`),
        text: `Hello ${fields.name},\n\nThank you for contacting us about ${fields.product}. ${next}\n\nIf you need to add anything, just reply to this email.\n`,
    });
};

module.exports = { sendInquiryEmail, sendConfirmationEmail };