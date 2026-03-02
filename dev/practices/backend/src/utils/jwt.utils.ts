import * as jwt from 'jsonwebtoken';
import { config } from '../config';

export interface ITokenPayload {
    userId: string;
    email: string;
    roles?: string[];
}

export const generateAccessToken = (payload: ITokenPayload): string => {
    return jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
};

export const generateRefreshToken = (payload: ITokenPayload): string => {
    return jwt.sign(payload, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiresIn,
    } as jwt.SignOptions);
};

export const verifyAccessToken = (token: string): ITokenPayload => {
    try {
        return jwt.verify(token, config.jwt.secret as jwt.Secret) as ITokenPayload;
    } catch (error) {
        throw new Error('Invalid or expired access token');
    }
};

export const verifyRefreshToken = (token: string): ITokenPayload => {
    try {
        return jwt.verify(token, config.jwt.refreshSecret as jwt.Secret) as ITokenPayload;
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};

export const decodeToken = (token: string): ITokenPayload | null => {
    const decoded = jwt.decode(token);
    if (decoded && typeof decoded === "object") return decoded as ITokenPayload;
    return null;
};
