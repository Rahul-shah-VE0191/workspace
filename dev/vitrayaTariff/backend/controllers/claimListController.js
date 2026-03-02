const { validationResult } = require('express-validator');
const ClaimList = require('../models/ClaimList');
const { AppError } = require('../utils/appError');
const { catchAsync } = require('../utils/catchAsync');
const { APIFeatures } = require('../utils/apiFeatures');

/**
 * Get all claim list items with pagination and filtering
 * @route GET /api/claim-list
 * @query page - Page number (default: 1)
 * @query limit - Items per page (default: 10)
 * @query sort - Sort by field (default: -createdAt)
 * @query fields - Fields to include/exclude
 * @query Other filters: claim_id, hospital_code, master_category, irdai_payable, tariff_matched
 */
const getAllClaimListItems = catchAsync(async (req, res, _next) => {
    // Build query with filters, sorting, field limiting, and pagination
    const features = new APIFeatures(ClaimList.find(), req.query)
        .filter()
        .sort()
        .limitFields()
        .paginate();

    // Execute query
    const claimListItems = await features.query;

    // Get total count for pagination metadata
    const totalCount = await ClaimList.countDocuments();

    // Calculate pagination info
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
        status: 'success',
        results: claimListItems.length,
        pagination: {
            currentPage: page,
            totalPages,
            totalResults: totalCount,
            resultsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        },
        data: {
            claimListItems
        }
    });
});

/**
 * Get single claim list item by ID
 * @route GET /api/claim-list/:id
 */
const getClaimListItem = catchAsync(async (req, res, next) => {
    const claimListItem = await ClaimList.findById(req.params.id);

    if (!claimListItem) {
        return next(new AppError('No claim list item found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            claimListItem
        }
    });
});

/**
 * Get all claim list items by claim_id
 * @route GET /api/claim-list/by-claim/:claimId
 */
const getClaimListItemsByClaimId = catchAsync(async (req, res, _next) => {
    const { claimId } = req.params;

    const features = new APIFeatures(
        ClaimList.find({ claim_id: claimId }),
        req.query
    )
        .sort()
        .limitFields()
        .paginate();

    const claimListItems = await features.query;
    const totalCount = await ClaimList.countDocuments({ claim_id: claimId });

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 100;
    const totalPages = Math.ceil(totalCount / limit);

    res.status(200).json({
        status: 'success',
        results: claimListItems.length,
        pagination: {
            currentPage: page,
            totalPages,
            totalResults: totalCount,
            resultsPerPage: limit,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        },
        data: {
            claimListItems
        }
    });
});

/**
 * Get statistics and aggregations
 * @route GET /api/claim-list/stats
 */
const getClaimListStats = catchAsync(async (req, res, _next) => {
    const stats = await ClaimList.aggregate([
        {
            $group: {
                _id: '$master_category',
                count: { $sum: 1 },
                totalAmount: { $sum: '$amount' },
                totalAdmissibleAmount: { $sum: '$admissible_amount' },
                averageAmount: { $avg: '$amount' },
                payableCount: {
                    $sum: {
                        $cond: ['$irdai_payable', 1, 0]
                    }
                },
                tariffMatchedCount: {
                    $sum: {
                        $cond: ['$tariff_matched', 1, 0]
                    }
                }
            }
        },
        {
            $sort: { totalAmount: -1 }
        }
    ]);

    res.status(200).json({
        status: 'success',
        data: {
            categoryStats: stats
        }
    });
});

/**
 * Create new claim list item
 * @route POST /api/claim-list
 */
const createClaimListItem = catchAsync(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return next(new AppError('Validation failed', 400, errors.array()));
    }

    const newClaimListItem = await ClaimList.create(req.body);

    res.status(201).json({
        status: 'success',
        data: {
            claimListItem: newClaimListItem
        }
    });
});

/**
 * Update claim list item
 * @route PATCH /api/claim-list/:id
 */
const updateClaimListItem = catchAsync(async (req, res, next) => {
    const claimListItem = await ClaimList.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
            new: true,
            runValidators: true
        }
    );

    if (!claimListItem) {
        return next(new AppError('No claim list item found with that ID', 404));
    }

    res.status(200).json({
        status: 'success',
        data: {
            claimListItem
        }
    });
});

/**
 * Delete claim list item
 * @route DELETE /api/claim-list/:id
 */
const deleteClaimListItem = catchAsync(async (req, res, next) => {
    const claimListItem = await ClaimList.findByIdAndDelete(req.params.id);

    if (!claimListItem) {
        return next(new AppError('No claim list item found with that ID', 404));
    }

    res.status(204).json({
        status: 'success',
        data: null
    });
});

module.exports = {
    getAllClaimListItems,
    getClaimListItem,
    getClaimListItemsByClaimId,
    getClaimListStats,
    createClaimListItem,
    updateClaimListItem,
    deleteClaimListItem
};
