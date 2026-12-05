// Replace your existing inquiry routes file with this (keep your file's name)
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { createInquiry, getAllInquiries, updateInquiryStatus } = require('../controller/inquiryController');
const { protect } = require('../middleware/Authmiddleware');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { message: 'Too many enquiries. Please try again later.' },
});

router.post('/', limiter, createInquiry);
router.get('/', protect, getAllInquiries);
router.patch('/:id/status', protect, updateInquiryStatus);

module.exports = router;