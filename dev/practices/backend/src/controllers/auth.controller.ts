import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { User } from '../models/user.model';
import { hashPassword, comparePassword } from '../utils/password.utils';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.utils';
import { AppError, asyncHandler } from '../utils/error.utils';
import { UserRole } from '../types/enums';

export const register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new AppError('User with this email already exists', 400));
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await User.create({
        name,
        email,
        phone,
        passwordHash,
        roles: [UserRole.CUSTOMER],
    });

    // Generate tokens
    const accessToken = generateAccessToken({
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
    });

    const refreshToken = generateRefreshToken({
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
    });

    // Save refresh token
    user.refreshTokens.push(refreshToken);
    await user.save();

    res.status(201).json({
        status: 'success',
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                roles: user.roles,
            },
            accessToken,
            refreshToken,
        },
    });
});

export const login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user || !user.isActive) {
        return next(new AppError('Invalid email or password', 401));
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
        return next(new AppError('Invalid email or password', 401));
    }

    // Generate tokens
    const accessToken = generateAccessToken({
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
    });

    const refreshToken = generateRefreshToken({
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
    });

    // Save refresh token
    user.refreshTokens.push(refreshToken);
    await user.save();

    res.status(200).json({
        status: 'success',
        data: {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                roles: user.roles,
                restaurantIds: user.restaurantIds,
            },
            accessToken,
            refreshToken,
        },
    });
});

export const refresh = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return next(new AppError('Refresh token is required', 400));
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user and check if refresh token exists
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
        return next(new AppError('User not found or inactive', 401));
    }

    if (!user.refreshTokens.includes(refreshToken)) {
        return next(new AppError('Invalid refresh token', 401));
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken({
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
    });

    const newRefreshToken = generateRefreshToken({
        userId: user._id.toString(),
        email: user.email,
        roles: user.roles,
    });

    // Replace old refresh token with new one
    user.refreshTokens = user.refreshTokens.filter((token) => token !== refreshToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    res.status(200).json({
        status: 'success',
        data: {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
        },
    });
});

export const logout = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return next(new AppError('Refresh token is required', 400));
    }

    try {
        const decoded = verifyRefreshToken(refreshToken);

        const user = await User.findById(decoded.userId);
        if (user) {
            user.refreshTokens = user.refreshTokens.filter((token) => token !== refreshToken);
            await user.save();
        }
    } catch (error) {
        // Token might be expired, but we still want to logout
    }

    res.status(200).json({
        status: 'success',
        message: 'Logged out successfully',
    });
});

export const me = asyncHandler(async (req: any, res: Response, next: NextFunction) => {
    const user = await User.findById(req.user._id).select('-passwordHash -refreshTokens');

    if (!user) {
        return next(new AppError('User not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { user },
    });
});
