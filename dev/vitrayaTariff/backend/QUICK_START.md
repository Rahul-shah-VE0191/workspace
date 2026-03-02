# Quick Start Guide - AWS S3 Integration

## 🚀 Quick Setup (5 minutes)

### Step 1: Update Environment Variables
```bash
# Edit your .env file
nano .env
```

Add these lines:
```bash
AWS_ACCESS_KEY_ID=your-aws-access-key-here
AWS_SECRET_ACCESS_KEY=your-aws-secret-key-here
AWS_REGION=ap-south-1
AWS_S3_BUCKET_NAME=vitraya-tariff-ocr-documents
```

### Step 2: Test Configuration
```bash
npm run s3:test
```

✅ If all tests pass, you're ready!
❌ If tests fail, check AWS credentials and bucket name.

### Step 3: Start Using It
```bash
npm run dev
```

Your API will now automatically upload files to S3! 🎉

---

## 📝 API Changes

### Before (Local Storage)
```javascript
POST /api/ocr/extract-and-save
Response: {
  "filePath": "uploads/ocr-12345.pdf"
}
```

### After (S3 Storage)
```javascript
POST /api/ocr/extract-and-save
Response: {
  "filePath": "ocr-documents/userId/12345-file.pdf",  // S3 key
  "s3Key": "ocr-documents/userId/12345-file.pdf",
  "s3Url": "https://bucket.s3.region.amazonaws.com/...",
  "storageType": "s3"
}
```

---

## 🔄 Migrate Existing Files (Optional)

If you have files in the `uploads/` folder:

```bash
npm run s3:migrate
```

This will:
- ✅ Upload all local files to S3
- ✅ Update database records
- ✅ Show migration summary
- ℹ️ Local files will NOT be deleted (you can delete them manually after verifying)

---

## 🧪 Testing

### Test Upload
```bash
curl -X POST http://localhost:3000/api/ocr/extract-and-save \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@sample.pdf" \
  -F "name=Test Document"
```

### Check S3
```bash
aws s3 ls s3://vitraya-tariff-ocr-documents/ocr-documents/ --recursive
```

---

## 🔍 How to Get AWS Credentials

### Option 1: AWS Console (Recommended for Development)

1. **Login to AWS Console**: https://console.aws.amazon.com
2. **Create S3 Bucket**:
   - Go to S3 → Create bucket
   - Name: `vitraya-tariff-ocr-documents`
   - Region: `ap-south-1` (Asia Pacific - Mumbai)
   - Leave other settings as default

3. **Create IAM User**:
   - Go to IAM → Users → Create user
   - User name: `vitraya-tariff-app`
   - Access type: Programmatic access
   
4. **Attach Policy**:
   - Attach policy: `AmazonS3FullAccess` (or create custom policy)
   
5. **Get Credentials**:
   - Download the CSV file with:
     - Access Key ID
     - Secret Access Key
   - Add these to your `.env` file

### Option 2: AWS CLI

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure
aws configure
# Enter: Access Key ID, Secret Access Key, Region (ap-south-1), Output format (json)

# Create bucket
aws s3 mb s3://vitraya-tariff-ocr-documents --region ap-south-1

# Your credentials are now in ~/.aws/credentials
cat ~/.aws/credentials
```

---

## 🎯 Quick Troubleshooting

### Problem: "Missing credentials in config"
**Solution**: Check your `.env` file has AWS variables and restart server

### Problem: "Access Denied"
**Solution**: 
1. Verify IAM user has S3 permissions
2. Check bucket name is correct
3. Ensure credentials haven't expired

### Problem: "Bucket does not exist"
**Solution**: Create the bucket in AWS Console or use:
```bash
aws s3 mb s3://vitraya-tariff-ocr-documents --region ap-south-1
```

### Problem: Files uploading to local instead of S3
**Solution**: 
1. Ensure `storageType: 's3'` is set in OCRDocument model
2. Check S3 service is imported in controllers
3. Verify you're using `uploadFileAndPerformOCR()` function

---

## 📊 Verify Everything Works

### 1. Test S3 Configuration
```bash
npm run s3:test
```
Should show: ✓ All tests passed

### 2. Upload a Test File
```bash
# Through your API
curl -X POST http://localhost:3000/api/ocr/extract-and-save \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@test.pdf" \
  -F "name=Test"
```

### 3. Check Database
```bash
mongo
> use vitrayaTariff
> db.ocrdocuments.findOne({}, {name:1, s3Key:1, s3Url:1, storageType:1})
```

Should show: `storageType: "s3"` and S3 URLs

### 4. Check S3 Bucket
```bash
aws s3 ls s3://vitraya-tariff-ocr-documents/ocr-documents/ --recursive
```

Should show: Your uploaded files

---

## 💡 Pro Tips

### Tip 1: Keep Local Uploads Folder
The `uploads/` folder is still used temporarily during OCR processing. Files are automatically deleted after upload to S3.

### Tip 2: Access Private Files
Use presigned URLs for temporary access:
```javascript
const { getPresignedUrl } = require('./services/S3Service');
const url = await getPresignedUrl(s3Key, 3600); // Valid for 1 hour
```

### Tip 3: Cost Monitoring
Set up AWS Budgets to alert when S3 costs exceed threshold:
- AWS Console → Billing → Budgets
- Create budget: $10/month

### Tip 4: Backup Strategy
Enable versioning on your S3 bucket:
```bash
aws s3api put-bucket-versioning \
  --bucket vitraya-tariff-ocr-documents \
  --versioning-configuration Status=Enabled
```

---

## 📞 Need Help?

1. **Check Logs**: Look at console output for detailed errors
2. **Run Tests**: `npm run s3:test` to diagnose issues
3. **Read Docs**: See `S3_INTEGRATION.md` for comprehensive guide
4. **AWS Support**: Check AWS CloudWatch logs for S3 errors

---

## ✅ Success Checklist

- [ ] AWS S3 bucket created
- [ ] IAM user with S3 permissions created
- [ ] `.env` file updated with AWS credentials
- [ ] `npm run s3:test` passes all tests
- [ ] Server starts without errors
- [ ] Test file upload successful
- [ ] File appears in S3 bucket
- [ ] Database shows `storageType: "s3"`
- [ ] File deletion works
- [ ] (Optional) Existing files migrated

---

**You're all set! Your backend now uses AWS S3 for scalable file storage! 🎉**

For detailed information, see: `S3_INTEGRATION.md` and `IMPLEMENTATION_SUMMARY.md`
