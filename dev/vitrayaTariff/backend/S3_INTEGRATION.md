# AWS S3 Integration for OCR Document Storage

## Overview
This document describes the AWS S3 integration for storing OCR documents in the cloud instead of the local `uploads/` folder.

## Changes Made

### 1. New Files Created
- **`services/S3Service.js`** - Handles all S3 operations (upload, download, delete, presigned URLs)

### 2. Modified Files

#### `models/OCRDocument.js`
Added new fields:
- `s3Key` - The S3 object key/path
- `s3Url` - The public S3 URL
- `storageType` - Enum: 'local' or 's3' (defaults to 's3')

#### `services/fileProcessingService.js`
Added new functions:
- `uploadFileAndPerformOCR()` - Performs OCR on local file, then uploads to S3
- `deleteS3File()` - Deletes files from S3

#### `controllers/ocrController.js`
Updated functions:
- `saveDocument()` - Now requires S3 key and stores S3 metadata
- `deleteDocument()` - Handles both S3 and legacy local file deletion
- `extractAndSave()` - Now uploads to S3 after OCR processing

#### `config/s3.js`
Already configured with AWS SDK v3 client setup.

## Environment Variables

Add these to your `.env` file:

```bash
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
AWS_REGION=ap-south-1
AWS_S3_BUCKET_NAME=vitraya-tariff-ocr-documents
```

## AWS Setup

### 1. Create S3 Bucket
```bash
aws s3 mb s3://vitraya-tariff-ocr-documents --region ap-south-1
```

### 2. Set Bucket Policy (Optional - for private files)
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::YOUR_ACCOUNT_ID:user/YOUR_IAM_USER"
      },
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::vitraya-tariff-ocr-documents/*"
    }
  ]
}
```

### 3. Enable CORS (if accessing from frontend)
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:4200", "https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

### 4. Create IAM User/Role with Permissions
Required permissions:
- `s3:PutObject`
- `s3:GetObject`
- `s3:DeleteObject`
- `s3:ListBucket`

## How It Works

### Upload Flow
1. User uploads file via multer (temporary storage in `uploads/`)
2. OCR is performed on the local file
3. File is uploaded to S3 with organized structure: `ocr-documents/{userId}/{timestamp}-{filename}`
4. Local temporary file is deleted
5. Document metadata (including S3 key and URL) is saved to MongoDB

### Download/Access Flow
- For private files: Use `getPresignedUrl()` to generate temporary access URLs
- For public files: Use the stored `s3Url` directly

### Delete Flow
1. Retrieve document from MongoDB
2. Check `storageType` field
3. If 's3', delete from S3 using `s3Key`
4. If 'local' (legacy), delete from local filesystem
5. Remove document record from MongoDB

## File Organization in S3

```
s3://vitraya-tariff-ocr-documents/
└── ocr-documents/
    ├── {userId1}/
    │   ├── 1234567890-document1.pdf
    │   └── 1234567891-document2.jpg
    └── {userId2}/
        └── 1234567892-invoice.pdf
```

## Migration from Local to S3

For existing documents stored locally, you can run a migration script:

```javascript
// migration/migrateToS3.js
const OCRDocument = require('../models/OCRDocument');
const { uploadToS3 } = require('../services/S3Service');
const fs = require('fs').promises;
const path = require('path');

async function migrateLocalToS3() {
  const localDocuments = await OCRDocument.find({ 
    storageType: { $ne: 's3' } 
  });

  for (const doc of localDocuments) {
    try {
      if (await fs.access(doc.filePath)) {
        const s3Key = `ocr-documents/${doc.createdBy}/${Date.now()}-${path.basename(doc.filePath)}`;
        const result = await uploadToS3(doc.filePath, s3Key, doc.mimeType);
        
        doc.s3Key = result.key;
        doc.s3Url = result.url;
        doc.storageType = 's3';
        doc.filePath = result.key;
        await doc.save();
        
        // Optionally delete local file
        await fs.unlink(doc.filePath);
        
        console.log(`Migrated: ${doc._id}`);
      }
    } catch (error) {
      console.error(`Failed to migrate ${doc._id}:`, error);
    }
  }
}
```

## Testing

### Test Upload
```bash
curl -X POST http://localhost:3000/api/ocr/extract-and-save \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@test.pdf" \
  -F "name=Test Document"
```

### Verify in S3
```bash
aws s3 ls s3://vitraya-tariff-ocr-documents/ocr-documents/ --recursive
```

## Troubleshooting

### Error: "Missing credentials in config"
- Ensure AWS credentials are in `.env` file
- Check that `.env` is loaded correctly with `dotenv`

### Error: "Access Denied"
- Verify IAM user has correct S3 permissions
- Check bucket policy allows the IAM user

### Files not being deleted from local storage
- Check that `uploadFileAndPerformOCR` is completing successfully
- Verify file permissions

## Security Best Practices

1. **Never commit `.env` file** - Keep AWS credentials secret
2. **Use IAM roles** instead of access keys when running on EC2/ECS
3. **Enable bucket versioning** to prevent accidental data loss
4. **Set up lifecycle policies** to archive old documents to Glacier
5. **Use presigned URLs** for temporary access instead of making bucket public
6. **Enable S3 server-side encryption** (already enabled in code)
7. **Monitor S3 access logs** for unusual activity

## Cost Optimization

1. **Lifecycle policies**: Move old documents to S3 Glacier after 90 days
2. **Intelligent-Tiering**: Automatically move infrequently accessed files
3. **Delete temporary failed uploads** using S3 lifecycle rules
4. **Use CloudFront** for frequently accessed files to reduce S3 costs

## Backup Strategy

1. Enable S3 versioning for the bucket
2. Set up cross-region replication for disaster recovery
3. Regular database backups of MongoDB (document metadata)
4. Export S3 inventory reports monthly

## Next Steps

1. ✅ Install AWS SDK packages
2. ✅ Update environment variables
3. ✅ Create S3 bucket
4. ✅ Configure IAM permissions
5. 🔲 Test upload/download/delete operations
6. 🔲 Migrate existing local files to S3 (optional)
7. 🔲 Set up CloudWatch monitoring
8. 🔲 Configure lifecycle policies
