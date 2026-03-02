import { body, param, ValidationChain } from 'express-validator';
import { UserRole, OrderType, PaymentMethod, DiscountType } from '../types/enums';

export const loginValidation: ValidationChain[] = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const registerValidation: ValidationChain[] = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('phone').isMobilePhone('any').withMessage('Valid phone number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const createUserValidation: ValidationChain[] = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('phone').isMobilePhone('any').withMessage('Valid phone number is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('roles')
        .isArray()
        .withMessage('Roles must be an array')
        .custom((roles) => {
            return roles.every((role: string) => Object.values(UserRole).includes(role as UserRole));
        })
        .withMessage('Invalid role provided'),
];

export const createRestaurantValidation: ValidationChain[] = [
    body('name').trim().notEmpty().withMessage('Restaurant name is required'),
    body('address.street').trim().notEmpty().withMessage('Street address is required'),
    body('address.city').trim().notEmpty().withMessage('City is required'),
    body('address.state').trim().notEmpty().withMessage('State is required'),
    body('address.postcode').trim().notEmpty().withMessage('Postcode is required'),
    body('address.country').trim().notEmpty().withMessage('Country is required'),
    body('address.geo.lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    body('address.geo.lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    body('contactInfo.phone').isMobilePhone('any').withMessage('Valid phone number is required'),
    body('contactInfo.email').isEmail().withMessage('Valid email is required'),
];

export const createItemValidation: ValidationChain[] = [
    body('categoryId').isMongoId().withMessage('Valid category ID is required'),
    body('name').trim().notEmpty().withMessage('Item name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
];

export const createDiscountValidation: ValidationChain[] = [
    body('code').trim().notEmpty().toUpperCase().withMessage('Discount code is required'),
    body('type')
        .isIn(Object.values(DiscountType))
        .withMessage('Valid discount type is required'),
    body('value').isFloat({ min: 0 }).withMessage('Valid discount value is required'),
];

export const createOrderValidation: ValidationChain[] = [
    body('restaurantId').isMongoId().withMessage('Valid restaurant ID is required'),
    body('orderType').isIn(Object.values(OrderType)).withMessage('Valid order type is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('payment.method')
        .isIn(Object.values(PaymentMethod))
        .withMessage('Valid payment method is required'),
];

export const mongoIdValidation = param('id').isMongoId().withMessage('Valid ID is required');

export const restaurantIdValidation = param('rid')
    .isMongoId()
    .withMessage('Valid restaurant ID is required');
