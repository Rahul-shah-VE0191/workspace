const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const ocrController = require('../controllers/ocrController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Configure multer for OCR file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'ocr-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|bmp|tiff|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'application/pdf';

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images (JPEG, JPG, PNG, GIF, BMP, TIFF) and PDF files are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default for OCR
  },
  fileFilter: fileFilter
});

// Validation rules
const saveDocumentValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Document name is required and must be less than 200 characters'),
  body('filePath')
    .notEmpty()
    .withMessage('File path is required'),
  body('originalFileName')
    .notEmpty()
    .withMessage('Original filename is required')
];

const updateDocumentValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Document name must be less than 200 characters')
];

// Protect all OCR routes (require authentication)
router.use(protect);

// Extract text from uploaded file (no save)
router.post('/extract', 
  upload.single('file'),
  ocrController.extractText,
  
);

// Save OCR document to database (after extraction)
router.post('/save', 
  saveDocumentValidation,
  ocrController.saveDocument
);

// Extract and save in one operation
router.post('/extract-and-save', 
  upload.single('file'),
  body('name')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Document name is required and must be less than 200 characters'),
  ocrController.extractAndSave
);

// Get user's own OCR documents
router.get('/my-documents', ocrController.getMyDocuments);

// Get single OCR document
router.get('/documents/:id', ocrController.getDocument);

// Update OCR document text
router.patch('/documents/:id', 
  updateDocumentValidation,
  ocrController.updateDocument
);

// Delete OCR document
router.delete('/documents/:id', ocrController.deleteDocument);

// Admin/Manager routes (for viewing all documents)
router.use(restrictTo('admin', 'manager'));

// Get all OCR documents (admin only)
router.get('/documents', ocrController.getAllDocuments);

module.exports = router;
