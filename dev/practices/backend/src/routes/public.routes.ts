import { Router } from 'express';
import {
    getMenu,
    previewCart,
    createOrder,
    getOrder,
    getOrderHistory,
} from '../controllers/public.controller';
import { authenticate } from '../middleware/auth.middleware';
import { createOrderValidation } from '../middleware/validation.middleware';

const router = Router();

/**
 * @route   GET /api/public/restaurants/:rid/menu
 * @desc    Get restaurant menu
 * @access  Public
 */
router.get('/restaurants/:rid/menu', getMenu);

/**
 * @route   POST /api/public/cart/preview
 * @desc    Preview cart totals with discounts
 * @access  Public/Authenticated
 */
router.post('/cart/preview', previewCart);

/**
 * @route   POST /api/public/orders
 * @desc    Create new order
 * @access  Private (Customer)
 */
router.post('/orders', authenticate, createOrderValidation, createOrder);

/**
 * @route   GET /api/public/orders/:id
 * @desc    Get order by ID
 * @access  Private (Customer - own orders only)
 */
router.get('/orders/:id', authenticate, getOrder);

/**
 * @route   GET /api/public/orders
 * @desc    Get user's order history
 * @access  Private (Customer)
 */
router.get('/orders', authenticate, getOrderHistory);

export default router;
