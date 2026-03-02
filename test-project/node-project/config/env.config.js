require('dotenv').config();

module.exports = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/test-project',
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-2025',
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'your-super-secret-refresh-token-key-2025',
    ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'your-32-character-secret-key-2025@@'
};