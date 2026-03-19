const mongoose = require('mongoose');

const grnItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    orderedQuantity: {
        type: Number,
        required: true,
    },
    receivedQuantity: {
        type: Number,
        required: true,
        min: [0, 'Received quantity cannot be negative'],
    },
    rejectedQuantity: {
        type: Number,
        default: 0,
        min: 0,
    },
    remarks: {
        type: String,
        trim: true,
    },
});

const grnSchema = new mongoose.Schema(
    {
        grnNumber: {
            type: String,
            unique: true,
        },
        purchaseOrder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'PurchaseOrder',
            required: [true, 'Purchase Order reference is required'],
        },
        items: {
            type: [grnItemSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: 'GRN must have at least one item',
            },
        },
        receivedDate: {
            type: Date,
            default: Date.now,
        },
        receivedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        warehouse: {
            type: String,
            trim: true,
            default: 'Main Warehouse',
        },
        notes: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            enum: ['pending', 'processed', 'rejected'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

grnSchema.pre('save', async function (next) {
    if (!this.grnNumber) {
        const count = await mongoose.model('GRN').countDocuments();
        this.grnNumber = `GRN-${String(count + 1).padStart(6, '0')}`;
    }
    next();
});

module.exports = mongoose.model('GRN', grnSchema);
