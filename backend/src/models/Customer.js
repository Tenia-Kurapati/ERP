const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Customer name is required'],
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
        creditLimit: {
            type: Number,
            default: 0,
            min: [0, 'Credit limit cannot be negative'],
        },
        outstandingBalance: {
            type: Number,
            default: 0,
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

customerSchema.index({ name: 'text', 'contact.email': 'text' });

module.exports = mongoose.model('Customer', customerSchema);
