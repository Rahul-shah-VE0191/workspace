import { Router } from 'express';
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} from '../../controllers/admin/users.controller';
import { authenticate, requireRole } from '../../middleware/auth.middleware';
import { createUserValidation, mongoIdValidation } from '../../middleware/validation.middleware';
import { UserRole } from '../../types/enums';

const router = Router();

// All admin user routes require authentication and SUPER_ADMIN or RESTAURANT_ADMIN role
router.use(authenticate);
router.use(requireRole(UserRole.SUPER_ADMIN, UserRole.RESTAURANT_ADMIN));

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filtering
 * @access  Admin
 */
router.get('/', getAllUsers);

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get user by ID
 * @access  Admin
 */
router.get('/:id', mongoIdValidation, getUserById);

/**
 * @route   POST /api/admin/users
 * @desc    Create new user
 * @access  Admin
 */
router.post('/', createUserValidation, createUser);

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Update user
 * @access  Admin
 */
router.put('/:id', mongoIdValidation, updateUser);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete (deactivate) user
 * @access  Admin
 */
router.delete('/:id', mongoIdValidation, deleteUser);

export default router;
