const mongoose = require('mongoose');

const ocrDocumentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Document name is required'],
    trim: true,
    maxlength: [200, 'Document name cannot exceed 200 characters']
  },
  originalFileName: {
    type: String,
    required: [true, 'Original filename is required'],
    trim: true
  },
  extractedText: {
    type: String,
    default: ''
  },
  editedText: {
    type: String,
    default: ''
  },
  filePath: {
    type: String,
    required: [true, 'File path is required']
  },
  s3Key: {
    type: String,
    default: null
  },
  s3Url: {
    type: String,
    default: null
  },
  storageType: {
    type: String,
    enum: ['local', 's3'],
    default: 's3'
  },
  fileSize: {
    type: Number,
    default: 0
  },
  mimeType: {
    type: String,
    required: true
  },
  processingStatus: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  processingError: {
    type: String,
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for performance
ocrDocumentSchema.index({ createdBy: 1 });
ocrDocumentSchema.index({ processingStatus: 1 });
ocrDocumentSchema.index({ createdAt: -1 });

// Virtual for file extension
ocrDocumentSchema.virtual('fileExtension').get(function() {
  const path = require('path');
  return this.originalFileName ? path.extname(this.originalFileName).toLowerCase() : '';
});

// Virtual to check if document has text
ocrDocumentSchema.virtual('hasExtractedText').get(function() {
  return this.extractedText && this.extractedText.trim().length > 0;
});

// Method to update text content
ocrDocumentSchema.methods.updateText = function(extractedText, editedText = null) {
  this.extractedText = extractedText;
  if (editedText !== null) {
    this.editedText = editedText;
  }
  this.processingStatus = 'completed';
  this.updatedBy = this.createdBy; // Will be set properly in controller
  return this.save();
};

// Method to mark as failed
ocrDocumentSchema.methods.markAsFailed = function(error) {
  this.processingStatus = 'failed';
  this.processingError = error;
  return this.save();
};

module.exports = mongoose.model('OCRDocument', ocrDocumentSchema);
