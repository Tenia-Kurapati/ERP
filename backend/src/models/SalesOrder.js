const mongoose = require('mongoose');

const salesOrderItemSchema = new mongoose.Schema({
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
    unitPrice: {
        type: Number,
        required: true,
        min: [0, 'Unit price cannot be negative'],
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    subtotal: {
        type: Number,
    },
});

salesOrderItemSchema.pre('save', function () {
    this.subtotal = this.quantity * this.unitPrice * (1 - this.discount / 100);
});

const salesOrderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            unique: true,
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: [true, 'Customer is required'],
        },
        products: {
            type: [salesOrderItemSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: 'Sales order must have at least one product',
            },
        },
        status: {
            type: String,
            enum: {
                values: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
                message: 'Invalid status',
            },
            default: 'pending',
        },
        totalPrice: {
            type: Number,
            min: [0, 'Total price cannot be negative'],
        },
        discount: {
            type: Number,
            default: 0,
        },
        tax: {
            type: Number,
            default: 0,
        },
        shippingAddress: {
            type: String,
            trim: true,
        },
        notes: {
            type: String,
            trim: true,
        },
        expectedDeliveryDate: {
            type: Date,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    { timestamps: true }
);

// Auto-generate order number
salesOrderSchema.pre('save', async function () {
    if (!this.orderNumber) {
        const count = await mongoose.model('SalesOrder').countDocuments();
        this.orderNumber = `SO-${String(count + 1).padStart(6, '0')}`;
    }
    // Calculate total price from items
    if (this.products && this.products.length > 0) {
        const itemsTotal = this.products.reduce((sum, item) => {
            const subtotal = item.quantity * item.unitPrice * (1 - (item.discount || 0) / 100);
            return sum + subtotal;
        }, 0);
        this.totalPrice = itemsTotal - (this.discount || 0) + (this.tax || 0);
    }
});

module.exports = mongoose.model('SalesOrder', salesOrderSchema);
