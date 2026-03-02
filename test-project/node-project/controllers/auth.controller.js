const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { encrypt } = require('../utils/encryption.util');
const config = require('../config/env.config');

class AuthController {
    async login(req, res) {
        try {
            const { username, password } = req.body;
            const user = await User.findOne({ username });

            if (!user) {
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'Invalid credentials',
                    loginAttemptsLeft: 4
                }));
            }

            // Check if account is locked
            if (user.lockStatus && user.lockUntil > Date.now()) {
                return res.status(423).json(encrypt({
                    success: false,
                    message: 'Account is locked. Try again later.',
                    lockStatus: true,
                    lockUntil: user.lockUntil
                }));
            }

            // Verify password
            const isValid = await user.comparePassword(password);
            if (!isValid) {
                await user.incrementLoginAttempts();
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'Invalid credentials',
                    loginAttemptsLeft: 5 - user.loginAttempts,
                    lockStatus: user.lockStatus
                }));
            }

            // Reset login attempts on successful login
            await user.resetLoginAttempts();

            // Generate tokens
            const accessToken = jwt.sign(
                { userId: user._id },
                config.JWT_SECRET,
                { expiresIn: '1h' }
            );

            const refreshToken = jwt.sign(
                { userId: user._id },
                config.REFRESH_TOKEN_SECRET,
                { expiresIn: '7d' }
            );

            // Save refresh token
            user.refreshToken = refreshToken;
            await user.save();

            // Check password expiry for temporary passwords
            const passwordExpiryDays = user.getPasswordExpiryDays();
            
            return res.status(200).json(encrypt({
                success: true,
                accessToken,
                refreshToken,
                tempPasswordRequired: user.isTemporaryPassword,
                passwordExpiryDaysLeft: passwordExpiryDays,
                message: user.isTemporaryPassword ? 
                    `Temporary password valid for ${passwordExpiryDays} days...` : 
                    'Login successful',
                lockStatus: false,
                loginAttemptsLeft: 4
            }));
        } catch (error) {
            console.error('Login error:', error);
            return res.status(500).json(encrypt({
                success: false,
                message: 'Internal server error'
            }));
        }
    }

    async refreshToken(req, res) {
        try {
            const { refreshToken } = req.body;
            
            if (!refreshToken) {
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'Refresh token required'
                }));
            }

            // Verify refresh token
            const decoded = jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
            const user = await User.findOne({ _id: decoded.userId, refreshToken });

            if (!user) {
                return res.status(401).json(encrypt({
                    success: false,
                    message: 'Invalid refresh token'
                }));
            }

            // Generate new access token
            const accessToken = jwt.sign(
                { userId: user._id },
                config.JWT_SECRET,
                { expiresIn: '1h' }
            );

            return res.status(200).json(encrypt({
                success: true,
                accessToken
            }));
        } catch (error) {
            return res.status(401).json(encrypt({
                success: false,
                message: 'Invalid refresh token'
            }));
        }
    }

    async logout(req, res) {
        try {
            const { refreshToken } = req.body;
            
            // Remove refresh token from user
            await User.findOneAndUpdate(
                { refreshToken },
                { $unset: { refreshToken: 1 } }
            );

            return res.status(200).json(encrypt({
                success: true,
                message: 'Logged out successfully'
            }));
        } catch (error) {
            console.error('Logout error:', error);
            return res.status(500).json(encrypt({
                success: false,
                message: 'Internal server error'
            }));
        }
    }
}

module.exports = AuthController;