import { Router } from 'express';
import {
    getAllDiscounts,
    getDiscountById,
    createDiscount,
    updateDiscount,
    deleteDiscount,
    previewDiscount,
} from '../../controllers/admin/discounts.controller';
import {
    authenticate,
    requireRole,
    requireRestaurantAccess,
} from '../../middleware/auth.middleware';
import {
    createDiscountValidation,
    restaurantIdValidation,
} from '../../middleware/validation.middleware';
import { UserRole } from '../../types/enums';

const router = Router({ mergeParams: true });

router.use(authenticate);
router.use(requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN));
router.use(requireRestaurantAccess);

/**
 * @route   GET /api/admin/restaurants/:rid/discounts
 * @desc    Get all discounts
 * @access  Admin
 */
router.get('/', restaurantIdValidation, getAllDiscounts);

/**
 * @route   GET /api/admin/restaurants/:rid/discounts/:discountId
 * @desc    Get discount by ID
 * @access  Admin
 */
router.get('/:discountId', restaurantIdValidation, getDiscountById);

/**
 * @route   POST /api/admin/restaurants/:rid/discounts
 * @desc    Create discount
 * @access  Admin
 */
router.post('/', restaurantIdValidation, createDiscountValidation, createDiscount);

/**
 * @route   PUT /api/admin/restaurants/:rid/discounts/:discountId
 * @desc    Update discount
 * @access  Admin
 */
router.put('/:discountId', restaurantIdValidation, updateDiscount);

/**
 * @route   DELETE /api/admin/restaurants/:rid/discounts/:discountId
 * @desc    Delete discount
 * @access  Admin
 */
router.delete('/:discountId', restaurantIdValidation, deleteDiscount);

/**
 * @route   POST /api/admin/restaurants/:rid/discounts/preview
 * @desc    Preview discount on cart
 * @access  Admin
 */
router.post('/preview', restaurantIdValidation, previewDiscount);

export default router;
