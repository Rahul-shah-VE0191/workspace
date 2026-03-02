const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const Tesseract = require('tesseract.js');
const { createWorker } = require('tesseract.js');
const pdfParse = require('pdf-parse');
const sharp = require('sharp');
const { PDFDocument, degrees } = require('pdf-lib');
const { fromPath } = require('pdf2pic');
const { uploadToS3, deleteFromS3 } = require('./S3Service');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to allow only specific file types for OCR
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|bmp|tiff|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype) || file.mimetype === 'application/pdf';

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed for OCR processing!'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
  },
  fileFilter: fileFilter
});

/**
 * Perform OCR on uploaded file (comprehensive implementation)
 * @param {string} filePath - Path to the file
 * @returns {Promise<string>} - Extracted text
 */
const { spawn } = require('child_process');

/**
 * Convert PDF to images using Ghostscript (system dependency)
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Promise<Buffer[]>} - Array of image buffers
 */
const convertPdfToImages = (pdfPath) => {
  return new Promise((resolve, reject) => {
    const path = require('path');
    const fs = require('fs').promises;

    const outputDir = path.dirname(pdfPath);
    const outputPrefix = path.basename(pdfPath, path.extname(pdfPath)) + '-page';
    const outputPath = path.join(outputDir, outputPrefix + '-%03d.png');

    // Ghostscript command to convert PDF to PNG
    const gsArgs = [
      '-dSAFER',
      '-dBATCH',
      '-dNOPAUSE',
      '-sDEVICE=png16m',
      '-r300', // 300 DPI is good for OCR
      `-sOutputFile=${outputPath}`,
      pdfPath
    ];

    console.log('Spawning Ghostscript:', 'gs', gsArgs.join(' '));
    const gs = spawn('gs', gsArgs);

    gs.on('close', async (code) => {
      if (code !== 0) {
        return reject(new Error(`Ghostscript process exited with code ${code}`));
      }

      try {
        // Find all generated images
        const files = await fs.readdir(outputDir);
        const imageFiles = files
          .filter(file => file.startsWith(outputPrefix) && file.endsWith('.png'))
          .sort() // Ensure pages are in order
          .map(file => path.join(outputDir, file));

        console.log(`Ghostscript generated ${imageFiles.length} images`);

        const imageBuffers = [];
        for (const file of imageFiles) {
          const buffer = await fs.readFile(file);
          imageBuffers.push(buffer);
          // Clean up image file immediately
          await fs.unlink(file);
        }

        resolve(imageBuffers);
      } catch (err) {
        reject(err);
      }
    });

    gs.on('error', (err) => {
      reject(new Error(`Failed to start Ghostscript: ${err.message}`));
    });
  });
};

/**
 * Perform OCR on uploaded file (comprehensive implementation)
 * @param {string} filePath - Path to the file
 * @returns {Promise<string>} - Extracted text
 */
const performOCR = async (filePath) => {
  const path = require('path');
  const fs = require('fs').promises;

  try {
    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.pdf') {
      // 1. Try to extract text from the text layer first (fastest)
      try {
        const dataBuffer = await fs.readFile(filePath);
        const data = await pdfParse(dataBuffer);

        if (data.text && data.text.trim().length > 50) { // Threshold to ensure it's not just a watermark
          console.log('Extracted text from PDF text layer');
          return data.text.trim();
        }
      } catch (err) {
        console.warn('PDF text layer extraction failed, falling back to OCR:', err.message);
      }

      // 2. Fallback: Convert PDF pages to images and perform OCR (for scanned PDFs)
      console.log('PDF has no usable text layer, converting to images for OCR using Ghostscript...');

      try {
        // Convert all pages to image buffers using Ghostscript
        const imageBuffers = await convertPdfToImages(filePath);

        console.log(`Converted PDF to ${imageBuffers.length} images. Starting OCR...`);

        let fullText = '';
        for (let i = 0; i < imageBuffers.length; i++) {
          console.log(`Processing page ${i + 1}/${imageBuffers.length}...`);
          const { data: { text } } = await Tesseract.recognize(imageBuffers[i], 'eng', {
            // logger: m => console.log(`Page ${i+1}:`, m.status, m.progress)
          });
          fullText += text + '\n\n';
        }

        return fullText.trim();
      } catch (gsError) {
        console.error('Ghostscript conversion failed:', gsError);
        throw new Error('Failed to process scanned PDF. Please ensure the file is valid.');
      }

    } else if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff'].includes(ext)) {
      // For image files
      console.log('Performing OCR on image file...');
      const { data: { text } } = await Tesseract.recognize(filePath, 'eng');
      return text.trim();
    } else {
      throw new Error(`Unsupported file type for OCR: ${ext}`);
    }
  } catch (error) {
    console.error('OCR processing error:', error);
    throw new Error(`OCR processing failed: ${error.message}`);
  }
};

/**
 * Extract text from PDF file
 * @param {string} pdfPath - Path to the PDF file
 * @returns {Promise<string>} - Extracted text
 */
const extractTextFromPDF = async (pdfPath) => {
  try {
    const dataBuffer = await fs.readFile(pdfPath);
    const data = await pdfParse(dataBuffer);
    return data.text.trim();
  } catch (error) {
    throw new Error(`PDF processing failed: ${error.message}`);
  }
};

/**
 * Process uploaded file based on its type
 * @param {Object} file - Multer file object
 * @returns {Promise<Object>} - Processing result
 */
const processUploadedFile = async (file) => {
  const result = {
    filename: file.filename,
    originalname: file.originalname,
    path: file.path,
    size: file.size,
    mimetype: file.mimetype,
    extractedText: null,
    processed: false
  };

  try {
    // Check if file is an image
    if (file.mimetype.startsWith('image/')) {
      result.extractedText = await extractTextFromImage(file.path);
      result.processed = true;
      result.processingType = 'OCR';
    }
    // Check if file is a PDF
    else if (file.mimetype === 'application/pdf') {
      result.extractedText = await extractTextFromPDF(file.path);
      result.processed = true;
      result.processingType = 'PDF_PARSE';
    }
    // For other file types, just store the file info
    else {
      result.processingType = 'FILE_STORAGE';
    }

    return result;
  } catch (error) {
    result.error = error.message;
    return result;
  }
};

/**
 * Delete uploaded file
 * @param {string} filePath - Path to the file to delete
 * @returns {Promise<boolean>} - Success status
 */
const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    console.error(`Failed to delete file: ${error.message}`);
    return false;
  }
};

/**
 * Get file info without processing
 * @param {Object} file - Multer file object
 * @returns {Object} - File information
 */
const getFileInfo = (file) => {
  return {
    filename: file.filename,
    originalname: file.originalname,
    path: file.path,
    size: file.size,
    mimetype: file.mimetype,
    uploadedAt: new Date()
  };
};

/**
 * Upload file to S3 and perform OCR
 * @param {Object} file - Multer file object
 * @param {string} userId - User ID for organizing S3 structure
 * @returns {Promise<Object>} - S3 upload result and extracted text
 */
const uploadFileAndPerformOCR = async (file, userId) => {
  let extractedText = '';
  
  try {
    // 1. Perform OCR on local file first
    console.log('Starting OCR on local file:', file.path);
    extractedText = await performOCR(file.path);
    console.log('OCR completed, text length:', extractedText.length);
    
    // 2. Generate S3 key with organized folder structure
    const timestamp = Date.now();
    const sanitizedFilename = path.basename(file.originalname);
    const s3Key = `ocr-documents/${userId}/${timestamp}-${sanitizedFilename}`;
    
    // 3. Upload to S3
    console.log('Uploading to S3 with key:', s3Key);
    const s3Result = await uploadToS3(file.path, s3Key, file.mimetype);
    console.log('Upload to S3 completed');
    
    // 4. Delete local file after successful upload
    await fs.unlink(file.path);
    console.log('Local temp file deleted:', file.path);
    
    return {
      s3Key: s3Result.key,
      s3Url: s3Result.url,
      s3Location: s3Result.location,
      extractedText,
      originalFileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype
    };
  } catch (error) {
    console.error('Upload and OCR Error:', error);
    // Clean up local file on error
    try {
      await fs.unlink(file.path);
      console.log('Local file cleaned up after error');
    } catch (unlinkError) {
      console.warn('Failed to delete local file:', unlinkError.message);
    }
    throw error;
  }
};

/**
 * Delete file from S3 (replaces local deleteFile for S3)
 * @param {string} s3Key - S3 object key
 * @returns {Promise<boolean>} - Success status
 */
const deleteS3File = async (s3Key) => {
  return await deleteFromS3(s3Key);
};

/**
 * Check and correct orientation of document pages
 * @param {string} filePath - Path to the uploaded file
 * @returns {string} - Path to the corrected file
 */
const checkAndCorrectOrientation = async (filePath) => {
  try {
    console.log('Starting orientation check for:', filePath);
    const fileExtension = path.extname(filePath).toLowerCase();
    
    if (fileExtension === '.pdf') {
      return await correctPDFOrientation(filePath);
    } else if (['.jpg', '.jpeg', '.png', '.tiff', '.tif', '.bmp'].includes(fileExtension)) {
      return await correctImageOrientation(filePath);
    } else {
      console.log('File type does not require orientation correction:', fileExtension);
      return filePath;
    }
  } catch (error) {
    console.error('Error in orientation correction:', error);
    // Return original file if correction fails
    console.log('Returning original file due to error');
    return filePath;
  }
};

/**
 * Detect orientation of an image using Tesseract OSD (Orientation and Script Detection)
 * @param {string} imagePath - Path to image file
 * @returns {number} - Rotation angle needed to correct orientation (0, 90, 180, 270)
 */
const detectImageOrientation = async (imagePath) => {
  let worker = null;
  try {
    // Create worker with OSD (Orientation and Script Detection) language
    worker = await createWorker('osd');

    // Detect orientation
    const { data } = await worker.detect(imagePath);
    
    console.log('Tesseract OSD result:', JSON.stringify(data, null, 2));

    if (!data) {
      console.warn('No orientation data returned');
      return 0;
    }

    // data.orientation_degrees is how much the image IS rotated from upright
    const detectedAngle = data.orientation_degrees ?? 0;
    const confidence = data.orientation_confidence ?? 0;

    console.log(`Detected angle: ${detectedAngle}°, confidence: ${confidence}`);

    // Only trust the result if confidence is reasonable (higher is better)
    if (confidence < 1.0) {
      console.warn(`Low orientation confidence (${confidence}), skipping correction`);
      return 0;
    }

    // Normalize to 0, 90, 180, 270
    const validAngles = [0, 90, 180, 270];
    const normalized = validAngles.reduce((prev, curr) =>
      Math.abs(curr - detectedAngle) < Math.abs(prev - detectedAngle) ? curr : prev
    );

    // Return the angle needed to CORRECT the orientation
    // If image is rotated 90° clockwise, we need to rotate -90° (or 270°) to fix it
    const correctionAngle = (360 - normalized) % 360;
    
    console.log(`Normalized angle: ${normalized}°, correction angle: ${correctionAngle}°`);
    
    return correctionAngle;
  } catch (err) {
    console.error('Orientation detection failed:', err.message);
    return 0;
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
};

/**
 * Correct orientation of a single image file
 * @param {string} imagePath - Path to image file
 * @returns {string} - Path to corrected image
 */
const correctImageOrientation = async (imagePath) => {
  try {
    console.log('Checking image orientation:', imagePath);
    
    // Detect orientation using file path (Tesseract needs file path for OSD)
    const rotationAngle = await detectImageOrientation(imagePath);
    
    if (rotationAngle === 0) {
      console.log('Image is correctly oriented (0°)');
      return imagePath;
    }
    
    // Read image and rotate to correct orientation
    console.log(`Rotating image by ${rotationAngle}° to correct orientation`);
    const imageBuffer = await fs.readFile(imagePath);
    const correctedBuffer = await sharp(imageBuffer)
      .rotate(rotationAngle)
      .toBuffer();
    
    // Save corrected image
    const dir = path.dirname(imagePath);
    const filename = path.basename(imagePath, path.extname(imagePath));
    const ext = path.extname(imagePath);
    const correctedPath = path.join(dir, `${filename}_corrected${ext}`);
    
    await fs.writeFile(correctedPath, correctedBuffer);
    console.log('Image orientation corrected and saved:', correctedPath);
    
    return correctedPath;
  } catch (error) {
    console.error('Error correcting image orientation:', error);
    return imagePath;
  }
};

/**
 * Correct orientation of PDF pages
 * @param {string} pdfPath - Path to PDF file
 * @returns {string} - Path to corrected PDF
 */
const correctPDFOrientation = async (pdfPath) => {
  try {
    console.log('Checking PDF orientation:', pdfPath);

    const pdfBytes = await fs.readFile(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pageCount = pdfDoc.getPageCount();

    console.log(`PDF has ${pageCount} page(s)`);

    let correctionsMade = false;

    for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
      console.log(`Processing page ${pageIndex + 1}/${pageCount}`);

      try {
        // Use pdf2pic to convert PDF page to image
        const options = {
          density: 200,
          saveFilename: `__tmp_page_${pageIndex + 1}`,
          savePath: path.dirname(pdfPath),
          format: 'png',
          width: 2000,
          height: 2000,
          preserveAspectRatio: true
        };

        const convert = fromPath(pdfPath, options);
        const pageResult = await convert(pageIndex + 1, { responseType: 'image' });

        if (!pageResult || !pageResult.path) {
          console.warn(`No image generated for page ${pageIndex + 1}`);
          continue;
        }

        const tmpImagePath = pageResult.path;

        // Detect orientation using temp image file path
        const rotationAngle = await detectImageOrientation(tmpImagePath);

        // Clean up temp file
        await fs.unlink(tmpImagePath).catch(() => {});

        if (rotationAngle !== 0) {
          console.log(`Page ${pageIndex + 1} needs rotation: ${rotationAngle}°`);

          const page = pdfDoc.getPage(pageIndex);
          const currentRotation = page.getRotation().angle;

          // rotationAngle is the correction needed (already computed as 360 - detected)
          // For pdf-lib, we add the rotation angle to current rotation
          const newRotation = (currentRotation + rotationAngle) % 360;

          page.setRotation(degrees(newRotation));
          correctionsMade = true;

          console.log(
            `Page ${pageIndex + 1}: currentRotation=${currentRotation}°, ` +
            `correctionAngle=${rotationAngle}°, newRotation=${newRotation}°`
          );
        } else {
          console.log(`Page ${pageIndex + 1} is correctly oriented`);
        }
      } catch (pageError) {
        console.warn(`Error processing page ${pageIndex + 1}:`, pageError.message);
      }
    }

    if (!correctionsMade) {
      console.log('PDF is correctly oriented, no changes needed');
      return pdfPath;
    }

    // Save corrected PDF
    const correctedPdfBytes = await pdfDoc.save();
    const dir = path.dirname(pdfPath);
    const filename = path.basename(pdfPath, '.pdf');
    const correctedPath = path.join(dir, `${filename}_corrected.pdf`);

    await fs.writeFile(correctedPath, correctedPdfBytes);
    console.log('Corrected PDF saved:', correctedPath);

    return correctedPath;
  } catch (error) {
    console.error('Error correcting PDF orientation:', error);
    return pdfPath;
  }
};

module.exports = {
  upload,
  performOCR,
  extractTextFromImage: performOCR, // Alias for backward compatibility
  extractTextFromPDF,
  processUploadedFile,
  deleteFile,
  getFileInfo,
  uploadFileAndPerformOCR,
  deleteS3File,
  checkAndCorrectOrientation,
};
