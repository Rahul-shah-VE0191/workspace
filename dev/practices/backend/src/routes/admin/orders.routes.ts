import { Router } from 'express';
import {
    getAllOrders,
    getOrderById,
    updateOrderStatus,
    assignDriver,
    processRefund,
} from '../../controllers/admin/orders.controller';
import {
    authenticate,
    requireRole,
    requireRestaurantAccess,
} from '../../middleware/auth.middleware';
import { restaurantIdValidation } from '../../middleware/validation.middleware';
import { UserRole } from '../../types/enums';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(
    requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN, UserRole.STAFF, UserRole.KITCHEN_STAFF)
);
router.use(requireRestaurantAccess);

/**
 * @route   GET /api/admin/restaurants/:rid/orders
 * @desc    Get all orders with filtering
 * @access  Admin/Staff
 */
router.get('/', restaurantIdValidation, getAllOrders);

/**
 * @route   GET /api/admin/restaurants/:rid/orders/:orderId
 * @desc    Get order by ID
 * @access  Admin/Staff
 */
router.get('/:orderId', restaurantIdValidation, getOrderById);

/**
 * @route   PUT /api/admin/restaurants/:rid/orders/:orderId/status
 * @desc    Update order status
 * @access  Admin/Staff
 */
router.put('/:orderId/status', restaurantIdValidation, updateOrderStatus);

/**
 * @route   POST /api/admin/restaurants/:rid/orders/:orderId/assign-driver
 * @desc    Assign driver to order
 * @access  Admin
 */
router.post(
    '/:orderId/assign-driver',
    requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN),
    restaurantIdValidation,
    assignDriver
);

/**
 * @route   POST /api/admin/restaurants/:rid/orders/:orderId/refund
 * @desc    Process refund
 * @access  Admin
 */
router.post(
    '/:orderId/refund',
    requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN),
    restaurantIdValidation,
    processRefund
);

export default router;
