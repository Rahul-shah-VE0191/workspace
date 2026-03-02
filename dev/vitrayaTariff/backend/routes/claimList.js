const express = require('express');
const { body } = require('express-validator');
const claimListController = require('../controllers/claimListController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Validation rules for creating/updating claim list items
const claimListValidation = [
    body('claim_id')
        .trim()
        .notEmpty()
        .withMessage('Claim ID is required'),
    body('hospital_code')
        .trim()
        .notEmpty()
        .withMessage('Hospital code is required'),
    body('bill_item_name')
        .trim()
        .notEmpty()
        .withMessage('Bill item name is required'),
    body('amount')
        .isFloat({ min: 0 })
        .withMessage('Amount must be a positive number'),
    body('unit_amount')
        .isFloat({ min: 0 })
        .withMessage('Unit amount must be a positive number'),
    body('quantity')
        .isInt({ min: 1 })
        .withMessage('Quantity must be at least 1'),
    body('master_category')
        .trim()
        .notEmpty()
        .withMessage('Master category is required')
];

// Public routes (if needed - currently all protected)
// router.get('/public', claimListController.getPublicClaimListItems);

// Protected routes - require authentication
router.use(protect);

/**
 * @route   GET /api/claim-list
 * @desc    Get all claim list items with pagination
 * @access  Protected
 * @query   page - Page number (default: 1)
 * @query   limit - Items per page (default: 10)
 * @query   sort - Sort by field (default: -createdAt)
 * @query   fields - Fields to select
 * @query   claim_id - Filter by claim ID
 * @query   hospital_code - Filter by hospital code
 * @query   master_category - Filter by category
 * @query   irdai_payable - Filter by payable status (true/false)
 * @query   tariff_matched - Filter by tariff match status (true/false)
 */
router.get('/', claimListController.getAllClaimListItems);

/**
 * @route   GET /api/claim-list/stats
 * @desc    Get claim list statistics grouped by category
 * @access  Protected
 */
router.get('/stats', claimListController.getClaimListStats);

/**
 * @route   GET /api/claim-list/by-claim/:claimId
 * @desc    Get all claim list items for a specific claim ID
 * @access  Protected
 * @param   claimId - The claim ID to filter by
 */
router.get('/by-claim/:claimId', claimListController.getClaimListItemsByClaimId);

/**
 * @route   GET /api/claim-list/:id
 * @desc    Get single claim list item by ID
 * @access  Protected
 */
router.get('/:id', claimListController.getClaimListItem);

// Admin/Manager only routes
router.use(restrictTo('admin', 'manager'));

/**
 * @route   POST /api/claim-list
 * @desc    Create new claim list item
 * @access  Admin/Manager only
 */
router.post('/', claimListValidation, claimListController.createClaimListItem);

/**
 * @route   PATCH /api/claim-list/:id
 * @desc    Update claim list item
 * @access  Admin/Manager only
 */
router.patch('/:id', claimListController.updateClaimListItem);

/**
 * @route   DELETE /api/claim-list/:id
 * @desc    Delete claim list item
 * @access  Admin/Manager only
 */
router.delete('/:id', claimListController.deleteClaimListItem);

module.exports = router;
