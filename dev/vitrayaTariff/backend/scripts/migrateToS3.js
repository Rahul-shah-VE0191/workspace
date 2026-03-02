/**
 * Migration Script: Local Files to AWS S3
 * 
 * This script migrates existing OCR documents from local storage to AWS S3.
 * Run this after setting up S3 configuration.
 * 
 * Usage: node scripts/migrateToS3.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const OCRDocument = require('../models/OCRDocument');
const { uploadToS3 } = require('../services/S3Service');
const fs = require('fs').promises;
const path = require('path');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  process.exit(1);
});

/**
 * Migrate a single document from local to S3
 */
async function migrateDocument(doc) {
  try {
    // Check if already migrated
    if (doc.storageType === 's3' && doc.s3Key) {
      console.log(`⏭️  Skipping ${doc._id} - already migrated`);
      return { status: 'skipped', documentId: doc._id };
    }

    // Check if local file exists
    const localPath = path.resolve(doc.filePath);
    try {
      await fs.access(localPath);
    } catch (error) {
      console.log(`❌ Local file not found for ${doc._id}: ${doc.filePath}`);
      return { status: 'file_not_found', documentId: doc._id, filePath: doc.filePath };
    }

    // Generate S3 key
    const timestamp = Date.now();
    const fileName = path.basename(doc.filePath);
    const s3Key = `ocr-documents/${doc.createdBy}/${timestamp}-${fileName}`;

    console.log(`📤 Uploading ${fileName} to S3...`);

    // Upload to S3
    const result = await uploadToS3(localPath, s3Key, doc.mimeType || 'application/octet-stream');

    // Update document in database
    doc.s3Key = result.key;
    doc.s3Url = result.url;
    doc.storageType = 's3';
    doc.filePath = result.key; // Update filePath to S3 key
    await doc.save();

    console.log(`✅ Migrated ${doc._id}: ${fileName}`);

    // Optionally delete local file (uncomment to enable)
    // await fs.unlink(localPath);
    // console.log(`🗑️  Deleted local file: ${localPath}`);

    return { status: 'success', documentId: doc._id, s3Key: result.key };
  } catch (error) {
    console.error(`❌ Failed to migrate ${doc._id}:`, error.message);
    return { status: 'error', documentId: doc._id, error: error.message };
  }
}

/**
 * Main migration function
 */
async function migrateAllDocuments() {
  console.log('\n🚀 Starting migration from local storage to AWS S3...\n');

  try {
    // Find all documents that are not yet migrated
    const documents = await OCRDocument.find({
      $or: [
        { storageType: { $ne: 's3' } },
        { storageType: { $exists: false } }
      ]
    }).sort({ createdAt: 1 });

    if (documents.length === 0) {
      console.log('✅ No documents to migrate. All documents are already on S3.');
      return;
    }

    console.log(`📊 Found ${documents.length} documents to migrate\n`);

    const results = {
      total: documents.length,
      success: 0,
      skipped: 0,
      fileNotFound: 0,
      errors: 0,
      errorDetails: []
    };

    // Migrate each document
    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      console.log(`\n[${i + 1}/${documents.length}] Processing document: ${doc.name}`);
      
      const result = await migrateDocument(doc);
      
      if (result.status === 'success') results.success++;
      else if (result.status === 'skipped') results.skipped++;
      else if (result.status === 'file_not_found') results.fileNotFound++;
      else if (result.status === 'error') {
        results.errors++;
        results.errorDetails.push(result);
      }

      // Add a small delay to avoid overwhelming S3
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Print summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total documents:        ${results.total}`);
    console.log(`✅ Successfully migrated: ${results.success}`);
    console.log(`⏭️  Already migrated:     ${results.skipped}`);
    console.log(`❓ File not found:       ${results.fileNotFound}`);
    console.log(`❌ Errors:               ${results.errors}`);
    console.log('='.repeat(60));

    if (results.errorDetails.length > 0) {
      console.log('\n❌ Error Details:');
      results.errorDetails.forEach(err => {
        console.log(`  - Document ${err.documentId}: ${err.error}`);
      });
    }

    console.log('\n✨ Migration completed!\n');

  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    throw error;
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed.');
  }
}

// Run migration
if (require.main === module) {
  migrateAllDocuments()
    .then(() => {
      console.log('✅ Script completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Script failed:', error);
      process.exit(1);
    });
}

module.exports = { migrateDocument, migrateAllDocuments };
