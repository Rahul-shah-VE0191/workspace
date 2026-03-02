const mongoose = require('mongoose');

const claimListSchema = new mongoose.Schema({
    claim_id: {
        type: String,
        required: [true, 'Claim ID is required'],
        trim: true,
        index: true
    },
    hospital_code: {
        type: String,
        required: [true, 'Hospital code is required'],
        trim: true,
        index: true
    },
    bill_procedure_code: {
        type: Number,
        index: true
    },
    bill_item_name: {
        type: String,
        required: [true, 'Bill item name is required'],
        trim: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount cannot be negative'],
        default: 0
    },
    unit_amount: {
        type: Number,
        required: [true, 'Unit amount is required'],
        min: [0, 'Unit amount cannot be negative'],
        default: 0
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [0, 'Quantity cannot be negative'],
        default: 1
    },
    master_category: {
        type: String,
        required: [true, 'Master category is required'],
        trim: true,
        index: true
    },
    irdai_payable: {
        type: Boolean,
        default: true
    },
    procedure_construct_payable_boolean: {
        type: Boolean,
        default: true
    },
    admissible_amount: {
        type: Number,
        min: [0, 'Admissible amount cannot be negative'],
        default: 0
    },
    admissible_amount_without_procedure_construct: {
        type: Number,
        min: [0, 'Admissible amount without procedure construct cannot be negative'],
        default: 0
    },
    tariff_text: {
        type: String,
        trim: true
    },
    tariff_matched: {
        type: Boolean,
        default: false
    },
    tariff_amount: {
        type: Number,
        min: [0, 'Tariff amount cannot be negative'],
        default: 0
    },
    procedure_construct_savings: {
        type: Number,
        default: 0
    },
    allowed_quantity_by_construct: {
        type: Number,
        min: [0, 'Allowed quantity by construct cannot be negative'],
        default: 1
    },
    const_remarks: {
        type: String,
        trim: true,
        default: 'default construct'
    }
}, {
    timestamps: true,
    collection: 'claim-list',
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for performance and querying
claimListSchema.index({ claim_id: 1, hospital_code: 1 });
claimListSchema.index({ master_category: 1 });
claimListSchema.index({ irdai_payable: 1 });
claimListSchema.index({ tariff_matched: 1 });
claimListSchema.index({ bill_item_name: 'text', tariff_text: 'text' });
claimListSchema.index({ createdAt: -1 });

// Virtual for calculated savings
claimListSchema.virtual('totalSavings').get(function () {
    return this.amount - this.admissible_amount;
});

// Virtual for payability status
claimListSchema.virtual('isFullyPayable').get(function () {
    return this.irdai_payable && this.procedure_construct_payable_boolean;
});

module.exports = mongoose.model('ClaimList', claimListSchema);
