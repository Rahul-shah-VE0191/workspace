/**
 * Test Script: AWS S3 Configuration
 * 
 * This script tests the AWS S3 configuration and connectivity.
 * Run this to verify S3 is properly set up before deploying.
 * 
 * Usage: node scripts/testS3Config.js
 */

require('dotenv').config();
const { s3Client, BUCKET_NAME } = require('../config/s3');
const { 
  uploadToS3, 
  getPresignedUrl, 
  deleteFromS3, 
  fileExistsInS3 
} = require('../services/S3Service');
const fs = require('fs');
const path = require('path');

const chalk = {
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`
};

/**
 * Check if required environment variables are set
 */
function checkEnvironmentVariables() {
  console.log(chalk.blue('\n1. Checking Environment Variables...'));
  
  const requiredVars = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_REGION',
    'AWS_S3_BUCKET_NAME'
  ];

  const missing = [];
  
  requiredVars.forEach(varName => {
    if (process.env[varName]) {
      console.log(chalk.green(`   ✓ ${varName}: ${varName === 'AWS_SECRET_ACCESS_KEY' ? '***' : process.env[varName]}`));
    } else {
      console.log(chalk.red(`   ✗ ${varName}: NOT SET`));
      missing.push(varName);
    }
  });

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  console.log(chalk.green('   ✓ All environment variables are set\n'));
}

/**
 * Test S3 bucket access
 */
async function testBucketAccess() {
  console.log(chalk.blue('2. Testing S3 Bucket Access...'));
  
  try {
    const { ListObjectsV2Command } = require('@aws-sdk/client-s3');
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      MaxKeys: 1
    });

    await s3Client.send(command);
    console.log(chalk.green(`   ✓ Successfully connected to bucket: ${BUCKET_NAME}\n`));
    return true;
  } catch (error) {
    console.log(chalk.red(`   ✗ Failed to access bucket: ${error.message}\n`));
    throw error;
  }
}

/**
 * Test file upload
 */
async function testFileUpload() {
  console.log(chalk.blue('3. Testing File Upload...'));
  
  try {
    // Create a test file
    const testContent = 'This is a test file for S3 integration testing.\nTimestamp: ' + new Date().toISOString();
    const testFilePath = path.join(__dirname, 'test-upload.txt');
    fs.writeFileSync(testFilePath, testContent);

    const s3Key = `test/${Date.now()}-test-upload.txt`;
    
    console.log(`   Uploading test file to: ${s3Key}`);
    const result = await uploadToS3(testFilePath, s3Key, 'text/plain');
    
    console.log(chalk.green(`   ✓ File uploaded successfully`));
    console.log(`   S3 Key: ${result.key}`);
    console.log(`   S3 URL: ${result.url}\n`);

    // Clean up local test file
    fs.unlinkSync(testFilePath);

    return s3Key;
  } catch (error) {
    console.log(chalk.red(`   ✗ Upload failed: ${error.message}\n`));
    throw error;
  }
}

/**
 * Test file existence check
 */
async function testFileExistence(s3Key) {
  console.log(chalk.blue('4. Testing File Existence Check...'));
  
  try {
    const exists = await fileExistsInS3(s3Key);
    
    if (exists) {
      console.log(chalk.green(`   ✓ File exists in S3: ${s3Key}\n`));
    } else {
      console.log(chalk.red(`   ✗ File not found in S3: ${s3Key}\n`));
    }

    return exists;
  } catch (error) {
    console.log(chalk.red(`   ✗ Existence check failed: ${error.message}\n`));
    throw error;
  }
}

/**
 * Test presigned URL generation
 */
async function testPresignedUrl(s3Key) {
  console.log(chalk.blue('5. Testing Presigned URL Generation...'));
  
  try {
    const url = await getPresignedUrl(s3Key, 300); // 5 minutes
    
    console.log(chalk.green(`   ✓ Presigned URL generated successfully`));
    console.log(`   URL (valid for 5 minutes): ${url.substring(0, 100)}...\n`);

    return url;
  } catch (error) {
    console.log(chalk.red(`   ✗ Presigned URL generation failed: ${error.message}\n`));
    throw error;
  }
}

/**
 * Test file deletion
 */
async function testFileDeletion(s3Key) {
  console.log(chalk.blue('6. Testing File Deletion...'));
  
  try {
    const success = await deleteFromS3(s3Key);
    
    if (success) {
      console.log(chalk.green(`   ✓ File deleted successfully: ${s3Key}\n`));
    } else {
      console.log(chalk.red(`   ✗ File deletion failed\n`));
    }

    return success;
  } catch (error) {
    console.log(chalk.red(`   ✗ Deletion failed: ${error.message}\n`));
    throw error;
  }
}

/**
 * Main test function
 */
async function runTests() {
  console.log(chalk.bold('\n' + '='.repeat(60)));
  console.log(chalk.bold('  AWS S3 Configuration Test'));
  console.log(chalk.bold('='.repeat(60)));

  let testS3Key = null;

  try {
    // Run all tests
    checkEnvironmentVariables();
    await testBucketAccess();
    testS3Key = await testFileUpload();
    await testFileExistence(testS3Key);
    await testPresignedUrl(testS3Key);
    await testFileDeletion(testS3Key);

    // Final success message
    console.log(chalk.bold(chalk.green('='.repeat(60))));
    console.log(chalk.bold(chalk.green('  ✓ All tests passed successfully!')));
    console.log(chalk.bold(chalk.green('  Your S3 configuration is working correctly.')));
    console.log(chalk.bold(chalk.green('='.repeat(60) + '\n')));

    return true;
  } catch (error) {
    console.log(chalk.bold(chalk.red('='.repeat(60))));
    console.log(chalk.bold(chalk.red('  ✗ Tests failed')));
    console.log(chalk.red(`  Error: ${error.message}`));
    console.log(chalk.bold(chalk.red('='.repeat(60) + '\n')));

    // Clean up test file if it exists
    if (testS3Key) {
      console.log(chalk.yellow('Cleaning up test file...'));
      try {
        await deleteFromS3(testS3Key);
        console.log(chalk.green('Test file cleaned up.\n'));
      } catch (cleanupError) {
        console.log(chalk.yellow('Could not clean up test file.\n'));
      }
    }

    return false;
  }
}

// Run tests
if (require.main === module) {
  runTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error(chalk.red('Unexpected error:'), error);
      process.exit(1);
    });
}

module.exports = { runTests };
