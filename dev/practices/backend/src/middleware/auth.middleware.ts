import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/error.utils';
import { verifyAccessToken } from '../utils/jwt.utils';
import { User } from '../models/user.model';
import { UserRole } from '../types/enums';

export interface AuthRequest extends Request {
    user?: any;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next(new AppError('No token provided', 401));
        }

        const token = authHeader.substring(7);

        const decoded = verifyAccessToken(token);

        const user = await User.findById(decoded.userId).select('-passwordHash -refreshTokens');

        if (!user || !user.isActive) {
            return next(new AppError('User not found or inactive', 401));
        }

        req.user = user;
        next();
    } catch (error: any) {
        return next(new AppError(error.message || 'Authentication failed', 401));
    }
};

export const requireRole = (...roles: UserRole[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        const hasRole = roles.some((role) => req.user.roles.includes(role));

        if (!hasRole) {
            return next(new AppError('Insufficient permissions', 403));
        }

        next();
    };
};

export const requirePermission = (...permissions: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        const hasPermission = permissions.every((permission) =>
            req.user.permissions.includes(permission)
        );

        if (!hasPermission) {
            return next(new AppError('Insufficient permissions', 403));
        }

        next();
    };
};

export const requireRestaurantAccess = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.user) {
            return next(new AppError('Authentication required', 401));
        }

        const restaurantId = req.params.rid || req.body.restaurantId;

        if (!restaurantId) {
            return next(new AppError('Restaurant ID required', 400));
        }

        // Super admin has access to all restaurants
        if (req.user.roles.includes(UserRole.SUPER_ADMIN)) {
            return next();
        }

        // Check if user has access to this restaurant
        const hasAccess = req.user.restaurantIds.some(
            (id: any) => id.toString() === restaurantId.toString()
        );

        if (!hasAccess) {
            return next(new AppError('Access denied to this restaurant', 403));
        }

        next();
    } catch (error: any) {
        return next(new AppError(error.message || 'Restaurant access check failed', 500));
    }
};
