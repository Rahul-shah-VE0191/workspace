import { Router } from 'express';
import {
    getAllRestaurants,
    getRestaurantById,
    createRestaurant,
    updateRestaurant,
    deleteRestaurant,
} from '../../controllers/admin/restaurants.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';
import {
    createRestaurantValidation,
    mongoIdValidation,
} from '../../middleware/validation.middleware';
import { UserRole } from '../../types/enums';

const router = Router();

router.use(authenticate);
router.use(requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN));

/**
 * @route   GET /api/admin/restaurants
 * @desc    Get all restaurants
 * @access  Admin
 */
router.get('/', getAllRestaurants);

/**
 * @route   GET /api/admin/restaurants/:id
 * @desc    Get restaurant by ID
 * @access  Admin
 */
router.get('/:id', mongoIdValidation, getRestaurantById);

/**
 * @route   POST /api/admin/restaurants
 * @desc    Create new restaurant
 * @access  Super Admin
 */
router.post('/', requireRole(UserRole.SUPER_ADMIN), createRestaurantValidation, createRestaurant);

/**
 * @route   PUT /api/admin/restaurants/:id
 * @desc    Update restaurant
 * @access  Admin
 */
router.put('/:id', mongoIdValidation, updateRestaurant);

/**
 * @route   DELETE /api/admin/restaurants/:id
 * @desc    Delete (deactivate) restaurant
 * @access  Super Admin
 */
router.delete('/:id', requireRole(UserRole.SUPER_ADMIN), mongoIdValidation, deleteRestaurant);

export default router;
