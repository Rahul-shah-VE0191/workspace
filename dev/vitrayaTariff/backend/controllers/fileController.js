const { catchAsync } = require('../utils/catchAsync');
const { AppError } = require('../utils/appError');
const { 
  upload, 
  processUploadedFile, 
  deleteFile, 
  getFileInfo 
} = require('../services/fileProcessingService');

/**
 * Upload single file
 */
const uploadFile = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file uploaded', 400));
  }

  const processedFile = await processUploadedFile(req.file);

  res.status(200).json({
    status: 'success',
    message: 'File uploaded successfully',
    data: {
      file: processedFile
    }
  });
});

/**
 * Upload multiple files
 */
const uploadMultipleFiles = catchAsync(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError('No files uploaded', 400));
  }

  const processedFiles = await Promise.all(
    req.files.map(file => processUploadedFile(file))
  );

  res.status(200).json({
    status: 'success',
    message: `${req.files.length} files uploaded successfully`,
    data: {
      files: processedFiles
    }
  });
});

/**
 * Extract text from image (OCR)
 */
const extractTextFromImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No image file uploaded', 400));
  }

  // Check if uploaded file is an image
  if (!req.file.mimetype.startsWith('image/')) {
    return next(new AppError('Please upload an image file', 400));
  }

  const processedFile = await processUploadedFile(req.file);

  res.status(200).json({
    status: 'success',
    message: 'Text extracted from image successfully',
    data: {
      file: processedFile
    }
  });
});

/**
 * Extract text from PDF
 */
const extractTextFromPDF = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No PDF file uploaded', 400));
  }

  // Check if uploaded file is a PDF
  if (req.file.mimetype !== 'application/pdf') {
    return next(new AppError('Please upload a PDF file', 400));
  }

  const processedFile = await processUploadedFile(req.file);

  res.status(200).json({
    status: 'success',
    message: 'Text extracted from PDF successfully',
    data: {
      file: processedFile
    }
  });
});

/**
 * Delete uploaded file
 */
const deleteUploadedFile = catchAsync(async (req, res, next) => {
  const { filename } = req.params;
  
  if (!filename) {
    return next(new AppError('Filename is required', 400));
  }

  const filePath = `uploads/${filename}`;
  const deleted = await deleteFile(filePath);

  if (!deleted) {
    return next(new AppError('Failed to delete file or file not found', 404));
  }

  res.status(200).json({
    status: 'success',
    message: 'File deleted successfully'
  });
});

/**
 * Get file information
 */
const getFileInformation = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file uploaded', 400));
  }

  const fileInfo = getFileInfo(req.file);

  res.status(200).json({
    status: 'success',
    data: {
      file: fileInfo
    }
  });
});

module.exports = {
  uploadFile,
  uploadMultipleFiles,
  extractTextFromImage,
  extractTextFromPDF,
  deleteUploadedFile,
  getFileInformation,
  // Export multer middleware for use in routes
  singleUpload: upload.single('file'),
  multipleUpload: upload.array('files', 10), // Max 10 files
  imageUpload: upload.single('image'),
  pdfUpload: upload.single('pdf')
};
