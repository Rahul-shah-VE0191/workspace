const mongoose = require('mongoose');

const tariffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tariff name is required'],
    trim: true,
    maxlength: [100, 'Tariff name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Tariff description is required'],
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['residential', 'commercial', 'industrial', 'agricultural']
  },
  baseRate: {
    type: Number,
    required: [true, 'Base rate is required'],
    min: [0, 'Base rate cannot be negative']
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    enum: ['USD', 'EUR', 'GBP', 'INR', 'JPY'],
    default: 'USD'
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kWh', 'unit', 'hour', 'month']
  },
  tiers: [{
    from: {
      type: Number,
      required: true,
      min: 0
    },
    to: {
      type: Number,
      required: true
    },
    rate: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  taxes: {
    serviceTax: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    vat: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    additionalCharges: [{
      name: String,
      amount: Number,
      type: {
        type: String,
        enum: ['fixed', 'percentage']
      }
    }]
  },
  applicableRegions: [{
    type: String,
    trim: true
  }],
  effectiveFrom: {
    type: Date,
    required: [true, 'Effective from date is required']
  },
  effectiveTo: {
    type: Date,
    validate: {
      validator: function(v) {
        return !v || v > this.effectiveFrom;
      },
      message: 'Effective to date must be after effective from date'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'archived'],
    default: 'draft'
  },
  version: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
tariffSchema.index({ category: 1, isActive: 1 });
tariffSchema.index({ effectiveFrom: 1, effectiveTo: 1 });
tariffSchema.index({ createdBy: 1 });
tariffSchema.index({ status: 1 });

// Virtual for checking if tariff is currently effective
tariffSchema.virtual('isCurrentlyEffective').get(function() {
  const now = new Date();
  const from = this.effectiveFrom;
  const to = this.effectiveTo;
  
  return this.isActive && 
         from <= now && 
         (!to || to >= now);
});

// Calculate total cost for given consumption
tariffSchema.methods.calculateCost = function(consumption) {
  if (!consumption || consumption <= 0) return 0;
  
  let totalCost = 0;
  let remainingConsumption = consumption;
  
  // Apply tiered pricing if tiers exist
  if (this.tiers && this.tiers.length > 0) {
    for (const tier of this.tiers) {
      if (remainingConsumption <= 0) break;
      
      const tierConsumption = Math.min(
        remainingConsumption, 
        tier.to - tier.from
      );
      
      totalCost += tierConsumption * tier.rate;
      remainingConsumption -= tierConsumption;
    }
  } else {
    // Simple base rate calculation
    totalCost = consumption * this.baseRate;
  }
  
  // Apply taxes
  if (this.taxes) {
    if (this.taxes.serviceTax) {
      totalCost += totalCost * (this.taxes.serviceTax / 100);
    }
    if (this.taxes.vat) {
      totalCost += totalCost * (this.taxes.vat / 100);
    }
    
    // Apply additional charges
    if (this.taxes.additionalCharges) {
      for (const charge of this.taxes.additionalCharges) {
        if (charge.type === 'fixed') {
          totalCost += charge.amount;
        } else if (charge.type === 'percentage') {
          totalCost += totalCost * (charge.amount / 100);
        }
      }
    }
  }
  
  return Math.round(totalCost * 100) / 100; // Round to 2 decimal places
};

module.exports = mongoose.model('Tariff', tariffSchema);
