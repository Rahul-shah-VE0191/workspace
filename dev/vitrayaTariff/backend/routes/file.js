const express = require('express');
const fileController = require('../controllers/fileController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Protect all file routes (require authentication)
router.use(protect);

// Single file upload
router.post('/upload', 
  fileController.singleUpload,
  fileController.uploadFile
);

// Multiple files upload
router.post('/upload-multiple', 
  fileController.multipleUpload,
  fileController.uploadMultipleFiles
);

// Extract text from image using OCR
router.post('/ocr', 
  fileController.imageUpload,
  fileController.extractTextFromImage
);

// Extract text from PDF
router.post('/pdf-extract', 
  fileController.pdfUpload,
  fileController.extractTextFromPDF
);

// Get file information
router.post('/info', 
  fileController.singleUpload,
  fileController.getFileInformation
);

// Delete uploaded file
router.delete('/:filename', fileController.deleteUploadedFile);

module.exports = router;
