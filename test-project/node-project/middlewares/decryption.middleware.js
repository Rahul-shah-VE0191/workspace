const { decrypt } = require('../utils/encryption.util');

const decryptionMiddleware = (req, res, next) => {
  if (req.body && req.body.data) {
    try {
      req.body = decrypt(req.body.data);
    } catch (err) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid encrypted data',
        code: 'DECRYPT_ERROR'
      });
    }
  }
  next();
};

module.exports = decryptionMiddleware;
