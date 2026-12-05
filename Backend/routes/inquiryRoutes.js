const express = require('express');
const router = express.Router();
const { createInquiry, getAllInquiries, updateInquiryStatus } = require('../controller/inquiryController');
const { protect } = require('../middleware/Authmiddleware');

router.post('/', createInquiry);
router.get('/', protect, getAllInquiries);
router.patch('/:id/status', protect, updateInquiryStatus);

module.exports = router;// Replace your existing inquiry routes file with this (keep your file's name)
const path = require('path');
const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { createInquiry, getAllInquiries, updateInquiryStatus } = require('../controller/inquiryController');
const { protect } = require('../middleware/Authmiddleware');

const allowedTypes = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.csv'];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (allowedTypes.includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
        cb(new Error('Only PDF, Word, Excel or CSV files are allowed.'));
    },
}).single('attachment');

const handleUpload = (req, res, next) => {
    upload(req, res, err => {
        if (err) return res.status(400).json({ message: err.message });
        next();
    });
};

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { message: 'Too many enquiries. Please try again later.' },
});

router.post('/', limiter, handleUpload, createInquiry);
router.get('/', protect, getAllInquiries);
router.patch('/:id/status', protect, updateInquiryStatus);

module.exports = router;