const { validationResult } = require('express-validator');
const OCRDocument = require('../models/OCRDocument');
const { AppError } = require('../utils/appError');
const { catchAsync } = require('../utils/catchAsync');
const { APIFeatures } = require('../utils/apiFeatures');
const { performOCR, deleteFile, uploadFileAndPerformOCR, deleteS3File, checkAndCorrectOrientation } = require('../services/fileProcessingService');

/**
 * Extract text from uploaded file using OCR
 */
const extractText = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file uploaded', 400));
  }

  try {
    const filePath = req.file.path;
    
    // Check and correct orientation before OCR
    console.log('Checking page orientation...');
    const correctedFilePath = await checkAndCorrectOrientation(filePath);
    
    // Perform OCR on the correctly oriented file
    const extractedText = await performOCR(correctedFilePath);  
  
    res.status(200).json({
      status: 'success',
      message: 'Text extracted successfully',
      data: {
        extractedText: extractedText,
        filePath: correctedFilePath,
        originalFileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('OCR Error:', error);
    return next(new AppError(`OCR processing failed: ${error.message}`, 500));
  }
});

/**
 * Save OCR document to database
 */
const saveDocument = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError('Validation failed', 400, errors.array()));
  }

  const { name, originalFileName, extractedText, editedText, s3Key, s3Url, fileSize, mimeType } = req.body;

  // Validate S3 key is provided
  if (!s3Key) {
    return next(new AppError('S3 key is required', 400));
  }

  const newDocument = await OCRDocument.create({
    name,
    originalFileName,
    extractedText: extractedText || '',
    editedText: editedText || '',
    filePath: s3Key, // Store S3 key for backward compatibility
    s3Key: s3Key,
    s3Url: s3Url,
    fileSize: fileSize || 0,
    mimeType: mimeType || 'application/octet-stream',
    processingStatus: 'completed',
    storageType: 's3',
    createdBy: req.user.id
  });

  res.status(201).json({
    status: 'success',
    message: 'Document saved successfully',
    data: {
      document: newDocument
    }
  });
});

/**
 * Get all OCR documents with pagination and filtering
 */
const getAllDocuments = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    OCRDocument.find().populate('createdBy', 'name email'),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const documents = await features.query;

  res.status(200).json({
    status: 'success',
    results: documents.length,
    data: {
      documents
    }
  });
});

/**
 * Get single OCR document by ID
 */
const getDocument = catchAsync(async (req, res, next) => {
  const document = await OCRDocument.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!document) {
    return next(new AppError('No document found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      document
    }
  });
});

/**
 * Update OCR document text
 */
const updateDocument = catchAsync(async (req, res, next) => {
  const { name, extractedText, editedText } = req.body;

  const document = await OCRDocument.findById(req.params.id);

  if (!document) {
    return next(new AppError('No document found with that ID', 404));
  }

  // Update fields
  if (name) document.name = name;
  if (extractedText !== undefined) document.extractedText = extractedText;
  if (editedText !== undefined) document.editedText = editedText;
  document.updatedBy = req.user.id;

  await document.save();

  res.status(200).json({
    status: 'success',
    message: 'Document updated successfully',
    data: {
      document
    }
  });
});

/**
 * Delete OCR document and associated file
 */
const deleteDocument = catchAsync(async (req, res, next) => {
  const document = await OCRDocument.findById(req.params.id);

  if (!document) {
    return next(new AppError('No document found with that ID', 404));
  }

  // Delete file from S3 or local storage
  if (document.filePath) {
    try {
      if (document.storageType === 's3' && document.s3Key) {
        // Delete from S3
        await deleteS3File(document.s3Key);
        console.log('S3 file deleted:', document.s3Key);
      } else {
        // Fallback for legacy local files
        await deleteFile(document.filePath);
        console.log('Local file deleted:', document.filePath);
      }
    } catch (error) {
      console.warn(`Failed to delete file: ${error.message}`);
      // Continue with database deletion even if file deletion fails
    }
  }

  await OCRDocument.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    message: 'Document deleted successfully'
  });
});

/**
 * Extract and save document in one operation
 */
const extractAndSave = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file uploaded', 400));
  }

  const { name } = req.body;

  if (!name) {
    return next(new AppError('Document name is required', 400));
  }

  try {
    // Check and correct orientation before processing
    console.log('Checking page orientation for user:', req.user.id);
    const correctedFilePath = await checkAndCorrectOrientation(req.file.path);
    
    // Update file path with corrected version
    const correctedFile = { ...req.file, path: correctedFilePath };
    
    // Upload to S3 and perform OCR
    console.log('Processing file for user:', req.user.id);
    const result = await uploadFileAndPerformOCR(correctedFile, req.user.id);

    // Save to database
    const newDocument = await OCRDocument.create({
      name,
      originalFileName: result.originalFileName,
      extractedText: result.extractedText,
      editedText: '',
      filePath: result.s3Key, // S3 key
      s3Key: result.s3Key,
      s3Url: result.s3Url,
      fileSize: result.fileSize,
      mimeType: result.mimeType,
      processingStatus: 'completed',
      storageType: 's3',
      createdBy: req.user.id
    });

    res.status(201).json({
      status: 'success',
      message: 'Document processed and saved successfully',
      data: {
        document: newDocument,
        extractedText: result.extractedText
      }
    });
  } catch (error) {
    console.error('OCR and Save Error:', error);

    // Mark document as failed if it was created
    try {
      const failedDoc = await OCRDocument.create({
        name,
        originalFileName: req.file.originalname,
        extractedText: '',
        editedText: '',
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        processingStatus: 'failed',
        processingError: error.message,
        storageType: 'local', // Failed uploads remain local
        createdBy: req.user.id
      });

      return res.status(500).json({
        status: 'error',
        message: 'OCR processing failed but document was saved with error status',
        data: {
          document: failedDoc
        }
      });
    } catch (dbError) {
      return next(new AppError(`OCR processing failed: ${error.message}`, 500));
    }
  }
});

/**
 * Get user's documents only
 */
const getMyDocuments = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    OCRDocument.find({ createdBy: req.user.id }),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const documents = await features.query;

  res.status(200).json({
    status: 'success',
    results: documents.length,
    data: {
      documents
    }
  });
});

module.exports = {
  extractText,
  saveDocument,
  getAllDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  extractAndSave,
  getMyDocuments
};
