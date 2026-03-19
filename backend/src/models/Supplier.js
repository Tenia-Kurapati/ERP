const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Supplier name is required'],
            trim: true,
            maxlength: [150, 'Name cannot exceed 150 characters'],
        },
        contact: {
            email: {
                type: String,
                lowercase: true,
                trim: true,
                match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
            },
            phone: {
                type: String,
                trim: true,
            },
        },
        address: {
            street: { type: String, trim: true },
            city: { type: String, trim: true },
            state: { type: String, trim: true },
            country: { type: String, trim: true, default: 'India' },
            postalCode: { type: String, trim: true },
        },
        taxId: {
            type: String,
            trim: true,
        },
        paymentTerms: {
            type: String,
            default: 'Net 30',
            trim: true,
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        notes: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true }
);

supplierSchema.index({ name: 'text', 'contact.email': 'text' });

module.exports = mongoose.model('Supplier', supplierSchema);
