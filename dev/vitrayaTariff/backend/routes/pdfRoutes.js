const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfController = require('../controllers/pdfController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Configure multer for PDF uploads
const uploadDir = path.join(__dirname, '../../../../tmp/pdf-uploads');

// Ensure upload directory exists
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

/**
 * @route POST /api/pdf/fix-orientation
 * @desc Fix PDF orientation using OCR detection
 * @access Private
 */
router.post('/fix-orientation', protect, upload.single('pdf'), pdfController.fixOrientation);

/**
 * @route GET /api/pdf/download/:filename
 * @desc Download the fixed PDF
 * @access Private
 */
router.get('/download/:filename', protect, pdfController.downloadPdf);

module.exports = router;
