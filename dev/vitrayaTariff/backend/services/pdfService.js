const { PDFDocument, degrees } = require('pdf-lib');
const { createWorker } = require('tesseract.js');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const logger = require('../utils/logger');

const OUTPUT_DIR = path.join(__dirname, '../../../../tmp/pdf-output');

/**
 * Main service: reads every page of the PDF,
 * detects orientation via OCR OSD (Orientation Script Detection),
 * corrects if needed, and merges all pages into one output PDF.
 *
 * @param {string} inputPath - Absolute path to the uploaded PDF
 * @param {string} originalName - Original filename (for output naming)
 * @returns {Promise<{totalPages, pagesFixed, pageResults, outputFileName, outputPath}>}
 */
const fixPdfOrientation = async (inputPath, originalName) => {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // Step 1: Read the input PDF
  const inputBytes = fs.readFileSync(inputPath);
  const srcDoc = await PDFDocument.load(inputBytes);
  const totalPages = srcDoc.getPageCount();

  const pageResults = [];
  let pagesFixed = 0;

  // We'll build a new PDF from scratch
  const outDoc = await PDFDocument.create();

  for (let i = 0; i < totalPages; i++) {
    const pageIndex = i + 1;
    logger.info(`[PDF Service] Analyzing page ${pageIndex}/${totalPages}...`);

    // Step 2: Render this single page to a PNG for OCR analysis
    const tempPagePath = path.join(os.tmpdir(), `pdf_page_${Date.now()}_${i}.png`);
    renderPageToImage(inputPath, i + 1, tempPagePath);

    // Step 3: Detect orientation using Tesseract OSD
    const { rotationNeeded, detectedOrientation } = await detectOrientation(tempPagePath);

    // Cleanup temp image
    fs.unlink(tempPagePath, () => {});

    // Step 4: Copy the page into output document
    const [copiedPage] = await outDoc.copyPages(srcDoc, [i]);

    // Step 5: Apply rotation correction if needed
    const corrected = rotationNeeded !== 0;
    if (corrected) {
      // pdf-lib rotation is CCW; we need to rotate to undo the detected misorientation
      const currentRotation = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((currentRotation + rotationNeeded) % 360));
      pagesFixed++;
    }

    outDoc.addPage(copiedPage);

    pageResults.push({
      page: pageIndex,
      originalOrientation: getOrientationLabel(0),
      detectedOrientation,
      corrected,
      rotationApplied: corrected ? rotationNeeded : 0,
    });
  }

  // Step 6: Serialize and save the output PDF
  const outputFileName = `fixed_${Date.now()}_${path.basename(originalName, '.pdf')}.pdf`;
  const outputPath = path.join(OUTPUT_DIR, outputFileName);
  const outBytes = await outDoc.save();
  fs.writeFileSync(outputPath, outBytes);

  logger.info(`[PDF Service] Done. Output: ${outputPath}`);

  return { totalPages, pagesFixed, pageResults, outputFileName, outputPath };
};

/**
 * Renders a single PDF page to a PNG using poppler's pdftoppm.
 * Falls back to ghostscript if pdftoppm is unavailable.
 */
const renderPageToImage = (pdfPath, pageNumber, outputPng) => {
  const outBase = outputPng.replace(/\.png$/, '');

  try {
    // pdftoppm renders pages to images (requires poppler-utils)
    execSync(
      `pdftoppm -r 150 -png -f ${pageNumber} -l ${pageNumber} "${pdfPath}" "${outBase}"`,
      { stdio: 'pipe' }
    );

    // pdftoppm creates files like outBase-1.png or outBase-01.png
    const dir = path.dirname(outputPng);
    const base = path.basename(outBase);
    const files = fs.readdirSync(dir).filter((f) => f.startsWith(base) && f.endsWith('.png'));
    if (files.length > 0) {
      fs.renameSync(path.join(dir, files[0]), outputPng);
    } else {
      throw new Error('pdftoppm did not produce output file');
    }
  } catch (err) {
    logger.warn(`[PDF Service] pdftoppm failed: ${err.message}, trying ghostscript...`);
    // Fallback: ghostscript
    try {
      execSync(
        `gs -dNOPAUSE -dBATCH -sDEVICE=png16m -r150 -dFirstPage=${pageNumber} -dLastPage=${pageNumber} -sOutputFile="${outputPng}" "${pdfPath}"`,
        { stdio: 'pipe' }
      );
      
      // Verify the output file exists
      if (!fs.existsSync(outputPng)) {
        throw new Error('Ghostscript did not produce output file');
      }
    } catch (gsErr) {
      logger.error(`[PDF Service] ghostscript also failed: ${gsErr.message}`);
      throw new Error(`Cannot render page ${pageNumber} to image. Install poppler-utils or ghostscript. Error: ${gsErr.message}`);
    }
  }
};

/**
 * Uses Tesseract OSD (Orientation & Script Detection) to determine
 * how much rotation is needed to make the page upright.
 *
 * Returns:
 *   rotationNeeded: degrees to rotate (0, 90, 180, 270)
 *   detectedOrientation: human-readable label
 */
const detectOrientation = async (imagePath) => {
  // First try using Tesseract's OSD via command line (more reliable)
  try {
    const result = execSync(
      `tesseract "${imagePath}" stdout --psm 0 2>/dev/null | grep -E "Rotate:|Orientation in degrees:"`,
      { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    );

    let rotate = 0;
    
    // Parse "Orientation in degrees: X" or "Rotate: X"
    const orientMatch = result.match(/Orientation in degrees:\s*(\d+)/);
    const rotateMatch = result.match(/Rotate:\s*(\d+)/);
    
    if (orientMatch) {
      rotate = parseInt(orientMatch[1], 10);
    } else if (rotateMatch) {
      rotate = parseInt(rotateMatch[1], 10);
    }

    // Normalize rotation to 0, 90, 180, 270
    rotate = ((rotate % 360) + 360) % 360;
    rotate = Math.round(rotate / 90) * 90;

    // To correct the orientation, we rotate by the detected amount
    // If page is rotated 90° CW, we need to rotate 270° (or -90°) to fix it
    const rotationNeeded = rotate === 0 ? 0 : (360 - rotate) % 360;
    const detectedOrientation = getOrientationLabel(rotate);

    logger.info(`[PDF Service] Tesseract OSD detected: ${rotate}°, rotation needed: ${rotationNeeded}°`);

    return { rotationNeeded, detectedOrientation };
  } catch (cmdErr) {
    logger.warn(`[PDF Service] Tesseract CLI OSD failed: ${cmdErr.message}, trying tesseract.js...`);
  }

  // Fallback to tesseract.js
  let worker = null;
  try {
    // Create worker with OSD language data
    worker = await createWorker('osd');

    // Use detect() for orientation detection (OSD mode)
    const { data } = await worker.detect(imagePath);

    let rotate = 0;
    
    // data.orientation contains the detected orientation (0, 1, 2, 3)
    // 0 = 0°, 1 = 270° (90° CW), 2 = 180°, 3 = 90° (90° CCW)
    if (data?.orientation !== undefined) {
      const orientationMap = { 0: 0, 1: 270, 2: 180, 3: 90 };
      rotate = orientationMap[data.orientation] ?? 0;
    } else if (data?.orientation_degrees !== undefined) {
      rotate = data.orientation_degrees;
    }

    // Normalize rotation
    rotate = ((rotate % 360) + 360) % 360;
    rotate = Math.round(rotate / 90) * 90;

    const rotationNeeded = rotate === 0 ? 0 : (360 - rotate) % 360;
    const detectedOrientation = getOrientationLabel(rotate);

    logger.info(`[PDF Service] Tesseract.js detected: ${rotate}°, rotation needed: ${rotationNeeded}°`);

    return { rotationNeeded, detectedOrientation };
  } catch (err) {
    logger.warn(`[PDF Service] OCR OSD failed for ${imagePath}: ${err.message}`);
    
    // Final fallback: analyze image dimensions for landscape detection
    return analyzeImageDimensions(imagePath);
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch (e) {
        // Ignore termination errors
      }
    }
  }
};

/**
 * Fallback: Analyze image dimensions to detect landscape orientation
 * This is a simple heuristic when OCR fails
 */
const analyzeImageDimensions = (imagePath) => {
  try {
    // Use identify (ImageMagick) to get dimensions
    const result = execSync(`identify -format "%w %h" "${imagePath}"`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    const [width, height] = result.trim().split(' ').map(Number);
    
    // If width > height significantly, it might be a landscape page that needs rotation
    // However, some documents are legitimately landscape, so we don't auto-rotate here
    logger.info(`[PDF Service] Image dimensions: ${width}x${height}`);
    
    return { rotationNeeded: 0, detectedOrientation: 'Unknown (OCR failed)' };
  } catch (err) {
    logger.warn(`[PDF Service] Dimension analysis failed: ${err.message}`);
    return { rotationNeeded: 0, detectedOrientation: 'Unknown (analysis failed)' };
  }
};

/**
 * Maps a rotation angle to a human-readable orientation label.
 */
const getOrientationLabel = (angle) => {
  const map = {
    0: 'Portrait (correct)',
    90: 'Rotated 90° CCW',
    180: 'Upside down',
    270: 'Rotated 90° CW',
  };
  return map[angle] ?? `Rotated ${angle}°`;
};

/**
 * Get the output directory path
 */
const getOutputDir = () => OUTPUT_DIR;

module.exports = {
  fixPdfOrientation,
  getOutputDir,
};
