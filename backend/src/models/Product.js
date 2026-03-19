const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Product title is required'],
            trim: true,
            maxlength: [200, 'Title cannot exceed 200 characters'],
        },
        SKU: {
            type: String,
            required: [true, 'SKU is required'],
            unique: true,
            uppercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
        },
        price: {
            type: Number,
            required: [true, 'Price is required'],
            min: [0, 'Price cannot be negative'],
        },
        stock: {
            type: Number,
            default: 0,
            min: [0, 'Stock cannot be negative'],
        },
        reorderLevel: {
            type: Number,
            default: 10,
            min: [0, 'Reorder level cannot be negative'],
        },
        category: {
            type: String,
            trim: true,
        },
        unit: {
            type: String,
            default: 'pcs',
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Virtual: low stock flag
productSchema.virtual('isLowStock').get(function () {
    return this.stock <= this.reorderLevel;
});

// Index for search performance
productSchema.index({ title: 'text', SKU: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
