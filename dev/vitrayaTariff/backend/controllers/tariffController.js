const { validationResult } = require('express-validator');
const Tariff = require('../models/Tariff');
const { AppError } = require('../utils/appError');
const { catchAsync } = require('../utils/catchAsync');
const { APIFeatures } = require('../utils/apiFeatures');

const getAllTariffs = catchAsync(async (req, res, _next) => {
  const features = new APIFeatures(Tariff.find(), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const tariffs = await features.query.populate('createdBy', 'name email');

  res.status(200).json({
    status: 'success',
    results: tariffs.length,
    data: {
      tariffs
    }
  });
});

const getTariff = catchAsync(async (req, res, next) => {
  const tariff = await Tariff.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('approvedBy', 'name email');

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      tariff
    }
  });
});

const createTariff = catchAsync(async (req, res, next) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError('Validation failed', 400, errors.array()));
  }

  const tariffData = {
    ...req.body,
    createdBy: req.user.id
  };

  const newTariff = await Tariff.create(tariffData);

  res.status(201).json({
    status: 'success',
    data: {
      tariff: newTariff
    }
  });
});

const updateTariff = catchAsync(async (req, res, next) => {
  const tariff = await Tariff.findById(req.params.id);

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  // Only allow updates to draft or rejected tariffs
  if (tariff.status === 'approved') {
    return next(new AppError('Cannot update approved tariffs', 400));
  }

  const updatedTariff = await Tariff.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true
    }
  );

  res.status(200).json({
    status: 'success',
    data: {
      tariff: updatedTariff
    }
  });
});

const deleteTariff = catchAsync(async (req, res, next) => {
  const tariff = await Tariff.findById(req.params.id);

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  // Only allow deletion of draft tariffs
  if (tariff.status !== 'draft') {
    return next(new AppError('Only draft tariffs can be deleted', 400));
  }

  await Tariff.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null
  });
});

const approveTariff = catchAsync(async (req, res, next) => {
  const tariff = await Tariff.findById(req.params.id);

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  if (tariff.status !== 'pending') {
    return next(new AppError('Only pending tariffs can be approved', 400));
  }

  tariff.status = 'approved';
  tariff.approvedBy = req.user.id;
  await tariff.save();

  res.status(200).json({
    status: 'success',
    data: {
      tariff
    }
  });
});

const activateTariff = catchAsync(async (req, res, next) => {
  const tariff = await Tariff.findByIdAndUpdate(
    req.params.id,
    { isActive: true },
    { new: true, runValidators: true }
  );

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      tariff
    }
  });
});

const deactivateTariff = catchAsync(async (req, res, next) => {
  const tariff = await Tariff.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true, runValidators: true }
  );

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      tariff
    }
  });
});

const getPublicTariffs = catchAsync(async (req, res, _next) => {
  const tariffs = await Tariff.find({
    isActive: true,
    status: 'approved'
  }).select('name description category baseRate currency unit effectiveFrom effectiveTo');

  res.status(200).json({
    status: 'success',
    results: tariffs.length,
    data: {
      tariffs
    }
  });
});

const calculateTariff = catchAsync(async (req, res, next) => {
  const { tariffId, consumption } = req.query;

  if (!tariffId || !consumption) {
    return next(new AppError('Tariff ID and consumption are required', 400));
  }

  const tariff = await Tariff.findById(tariffId);

  if (!tariff) {
    return next(new AppError('No tariff found with that ID', 404));
  }

  if (!tariff.isActive || tariff.status !== 'approved') {
    return next(new AppError('Tariff is not active or approved', 400));
  }

  const totalCost = tariff.calculateCost(parseFloat(consumption));

  res.status(200).json({
    status: 'success',
    data: {
      tariff: {
        id: tariff._id,
        name: tariff.name,
        category: tariff.category
      },
      consumption: parseFloat(consumption),
      totalCost,
      currency: tariff.currency,
      unit: tariff.unit
    }
  });
});

module.exports = {
  getAllTariffs,
  getTariff,
  createTariff,
  updateTariff,
  deleteTariff,
  approveTariff,
  activateTariff,
  deactivateTariff,
  getPublicTariffs,
  calculateTariff
};
