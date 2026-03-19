const mongoose = require('mongoose');

const purchaseOrderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
    },
    unitCost: {
        type: Number,
        required: true,
        min: [0, 'Unit cost cannot be negative'],
    },
    receivedQuantity: {
        type: Number,
        default: 0,
        min: 0,
    },
    subtotal: {
        type: Number,
    },
});

const purchaseOrderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            unique: true,
        },
        supplier: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Supplier',
            required: [true, 'Supplier is required'],
        },
        products: {
            type: [purchaseOrderItemSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: 'Purchase order must have at least one product',
            },
        },
        status: {
            type: String,
            enum: {
                values: ['draft', 'ordered', 'partially_received', 'fully_received', 'cancelled'],
                message: 'Invalid status',
            },
            default: 'draft',
        },
        totalCost: {
            type: Number,
            min: [0, 'Total cost cannot be negative'],
        },
        expectedDeliveryDate: {
            type: Date,
        },
        notes: {
            type: String,
            trim: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    { timestamps: true }
);

purchaseOrderSchema.pre('save', async function () {
    if (!this.orderNumber) {
        const count = await mongoose.model('PurchaseOrder').countDocuments();
        this.orderNumber = `PO-${String(count + 1).padStart(6, '0')}`;
    }
    if (this.products && this.products.length > 0) {
        this.totalCost = this.products.reduce((sum, item) => {
            return sum + item.quantity * item.unitCost;
        }, 0);
    }
});

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
