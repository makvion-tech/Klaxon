const prisma = require('../prisma');
const { sendInquiryEmail, sendConfirmationEmail } = require('../utils/mailer');

// Only these fields can be set by a visitor
const allowed = [
    'name', 'company', 'country', 'email', 'phone', 'product', 'productId',
    'quantity', 'specifications', 'port', 'incoterm', 'message',
];

const createInquiry = async (req, res, next) => {
    try {
        const body = req.body || {};
        const data = {};
        for (const key of allowed) {
            if (typeof body[key] === 'string') data[key] = body[key].trim();
        }
        data.marketingConsent = String(body.marketingConsent) === 'true';

        // The product page sends productId only, so look up the name
        if (!data.product && data.productId) {
            const p = await prisma.product.findUnique({ where: { id: data.productId }, select: { name: true } });
            if (p) data.product = p.name;
        }

        const missing = ['name', 'email', 'country', 'product'].filter(key => !data[key]);
        if (missing.length) {
            return res.status(400).json({ message: `Please fill in: ${missing.join(', ')}.` });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            return res.status(400).json({ message: 'Please enter a valid email address.' });
        }

        const isCoa = body.requestType === 'coa';
        const requestLabel = isCoa ? 'Certificate of Analysis request' : 'New enquiry';

        const inquiry = await prisma.inquiry.create({ data });
        console.log('Inquiry saved:', inquiry.id);

        // Team notification and visitor confirmation are independent
        const [team, visitor] = await Promise.allSettled([
            sendInquiryEmail(data, req.file, requestLabel),
            sendConfirmationEmail(data, isCoa),
        ]);
        if (team.status === 'rejected') console.error('Team email failed:', inquiry.id, team.reason?.message);
        if (visitor.status === 'rejected') console.error('Visitor email failed:', inquiry.id, visitor.reason?.message);

        // Attachments are only emailed, not stored, so a failed team email loses the file
        if (req.file && team.status === 'rejected') {
            return res.status(502).json({
                message: 'We saved your enquiry, but your attachment did not go through. Please send it to us on WhatsApp.',
            });
        }

        res.status(201).json({
            success: true,
            message: 'Your inquiry has been received. Our export team will contact you within 24 hours.',
        });
    } catch (err) {
        next(err);
    }
};

const getAllInquiries = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const where = status ? { status } : {};

        const [inquiries, total] = await Promise.all([
            prisma.inquiry.findMany({
                where,
                include: { product: { select: { id: true, name: true } } },
                orderBy: { createdAt: 'desc' },
                skip: (Number(page) - 1) * Number(limit),
                take: Number(limit),
            }),
            prisma.inquiry.count({ where }),
        ]);

        res.json({ success: true, data: inquiries, pagination: { page: Number(page), total } });
    } catch (err) {
        next(err);
    }
};

const updateInquiryStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const inquiry = await prisma.inquiry.update({
            where: { id: req.params.id },
            data: { status },
        });
        res.json({ success: true, data: inquiry });
    } catch (err) {
        next(err);
    }
};

module.exports = { createInquiry, getAllInquiries, updateInquiryStatus };