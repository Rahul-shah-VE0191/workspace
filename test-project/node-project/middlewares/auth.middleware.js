const jwt = require('jsonwebtoken');
const { encrypt } = require('../utils/encryption.util');
const config = require('../config/env.config');
const User = require('../models/user.model');

module.exports = {
    authenticateToken: async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            const token = authHeader && authHeader.split(' ')[1];

            if (!token) {
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'Access token is required'
                }));
            }

            const decoded = jwt.verify(token, config.JWT_SECRET);
            const user = await User.findById(decoded.userId);

            if (!user) {
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'User not found'
                }));
            }

            // Check if using temporary password and if it's expired
            if (user.isTemporaryPassword) {
                const daysLeft = user.getPasswordExpiryDays();
                if (daysLeft <= 0) {
                    return res.status(401).json(encrypt({
                        success: false,
                        message: 'Temporary password has expired',
                        tempPasswordRequired: true,
                        passwordExpiryDaysLeft: 0
                    }));
                }
            }

            req.user = user;
            next();
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'Token has expired'
                }));
            }
            return res.status(401).json(encrypt({
                success: false,
                message: 'Invalid token'
            }));
        }
    },
    
    isAdmin: async (req, res, next) => {
        if (req.user && req.user.role === 'admin') {
            return next();
        }
        return res.status(403).json(encrypt({
            success: false,
            message: 'Forbidden: Admin access required'
        }));
    }
};