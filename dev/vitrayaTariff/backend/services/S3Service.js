const { s3Client, BUCKET_NAME, Upload, GetObjectCommand, DeleteObjectCommand, getSignedUrl } = require('../config/s3');
const fs = require('fs');
const path = require('path');

/**
 * Upload file to S3
 * @param {string} localFilePath - Local file path
 * @param {string} s3Key - S3 object key (folder/filename)
 * @param {string} mimeType - File MIME type
 * @returns {Promise<Object>} - Upload result with S3 URL
 */
const uploadToS3 = async (localFilePath, s3Key, mimeType) => {
  try {
    const fileStream = fs.createReadStream(localFilePath);
    
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: BUCKET_NAME,
        Key: s3Key,
        Body: fileStream,
        ContentType: mimeType,
        ServerSideEncryption: 'AES256' // Enable server-side encryption
      }
    });

    const result = await upload.done();
    
    // Generate S3 URL
    const s3Url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${s3Key}`;
    
    console.log(`File uploaded successfully to S3: ${s3Key}`);
    
    return {
      location: result.Location,
      key: s3Key,
      bucket: BUCKET_NAME,
      url: s3Url
    };
  } catch (error) {
    console.error('S3 Upload Error:', error);
    throw new Error(`Failed to upload to S3: ${error.message}`);
  }
};

/**
 * Generate presigned URL for private S3 objects
 * @param {string} s3Key - S3 object key
 * @param {number} expiresIn - URL expiration in seconds (default: 1 hour)
 * @returns {Promise<string>} - Presigned URL
 */
const getPresignedUrl = async (s3Key, expiresIn = 3600) => {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key
    });

    const url = await getSignedUrl(s3Client, command, { expiresIn });
    return url;
  } catch (error) {
    console.error('Presigned URL Error:', error);
    throw new Error(`Failed to generate presigned URL: ${error.message}`);
  }
};

/**
 * Delete file from S3
 * @param {string} s3Key - S3 object key
 * @returns {Promise<boolean>} - Success status
 */
const deleteFromS3 = async (s3Key) => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key
    });

    await s3Client.send(command);
    console.log(`File deleted successfully from S3: ${s3Key}`);
    return true;
  } catch (error) {
    console.error('S3 Delete Error:', error);
    return false;
  }
};

/**
 * Download file from S3 to local temp directory
 * @param {string} s3Key - S3 object key
 * @param {string} localPath - Local destination path
 * @returns {Promise<string>} - Local file path
 */
const downloadFromS3 = async (s3Key, localPath) => {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key
    });

    const response = await s3Client.send(command);
    const writeStream = fs.createWriteStream(localPath);

    return new Promise((resolve, reject) => {
      response.Body.pipe(writeStream);
      writeStream.on('finish', () => {
        console.log(`File downloaded from S3 to: ${localPath}`);
        resolve(localPath);
      });
      writeStream.on('error', reject);
    });
  } catch (error) {
    console.error('S3 Download Error:', error);
    throw new Error(`Failed to download from S3: ${error.message}`);
  }
};

/**
 * Check if a file exists in S3
 * @param {string} s3Key - S3 object key
 * @returns {Promise<boolean>} - True if file exists
 */
const fileExistsInS3 = async (s3Key) => {
  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: s3Key
    });
    
    await s3Client.send(command);
    return true;
  } catch (error) {
    if (error.name === 'NoSuchKey' || error.$metadata?.httpStatusCode === 404) {
      return false;
    }
    throw error;
  }
};

module.exports = {
  uploadToS3,
  getPresignedUrl,
  deleteFromS3,
  downloadFromS3,
  fileExistsInS3
};
