const httpStatus = require('http-status').default || require('http-status');
const path = require('path');
const fs = require('fs');
const pdfService = require('../services/pdfService');
const { asyncHandler, responseHandler } = require('../utils/responseHandler');
const ApiError = require('../utils/appError');

/**
 * Fix PDF orientation
 * POST /api/pdf/fix-orientation
 */
const fixOrientation = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Please upload a PDF file');
  }

  const { path: inputPath, originalname } = req.file;

  // Validate file type
  if (!originalname.toLowerCase().endsWith('.pdf')) {
    // Clean up uploaded file
    fs.unlink(inputPath, () => {});
    throw new ApiError(httpStatus.BAD_REQUEST, 'Only PDF files are allowed');
  }

  try {
    const result = await pdfService.fixPdfOrientation(inputPath, originalname);

    // Clean up the uploaded file after processing
    fs.unlink(inputPath, () => {});

    responseHandler(res, httpStatus.OK, 'PDF orientation fixed successfully', {
      totalPages: result.totalPages,
      pagesFixed: result.pagesFixed,
      pageResults: result.pageResults,
      outputFileName: result.outputFileName,
      downloadUrl: `/api/pdf/download/${result.outputFileName}`,
    });
  } catch (error) {
    // Clean up uploaded file on error
    fs.unlink(inputPath, () => {});
    
    // Wrap non-ApiError errors
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, error.message || 'Failed to process PDF');
  }
});

/**
 * Download fixed PDF
 * GET /api/pdf/download/:filename
 */
const downloadPdf = asyncHandler(async (req, res) => {
  if (!req.params.filename) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Filename is required');
  }

  const { filename } = req.params;

  // Sanitize filename to prevent directory traversal
  const sanitizedFilename = path.basename(filename);
  const filePath = path.join(pdfService.getOutputDir(), sanitizedFilename);

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    throw new ApiError(httpStatus.NOT_FOUND, 'File not found');
  }

  // Set headers for file download
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${sanitizedFilename}"`);

  // Stream the file
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);

  // Optionally delete the file after download (uncomment if needed)
  // fileStream.on('end', () => {
  //   fs.unlink(filePath, () => {});
  // });
});

module.exports = {
  fixOrientation,
  downloadPdf,
};
