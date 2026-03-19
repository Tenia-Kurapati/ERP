const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema(
    {
        invoiceNumber: {
            type: String,
            unique: true,
        },
        salesOrder: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'SalesOrder',
            required: [true, 'Sales Order reference is required'],
        },
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
        },
        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                },
                description: String,
                quantity: Number,
                unitPrice: Number,
                discount: { type: Number, default: 0 },
                subtotal: Number,
            },
        ],
        subtotal: {
            type: Number,
            required: true,
            min: 0,
        },
        taxRate: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        taxAmount: {
            type: Number,
            default: 0,
        },
        discount: {
            type: Number,
            default: 0,
        },
        total: {
            type: Number,
            required: true,
            min: 0,
        },
        amountPaid: {
            type: Number,
            default: 0,
        },
        balance: {
            type: Number,
        },
        status: {
            type: String,
            enum: ['draft', 'sent', 'partially_paid', 'paid', 'overdue', 'cancelled'],
            default: 'draft',
        },
        issueDate: {
            type: Date,
            default: Date.now,
        },
        dueDate: {
            type: Date,
            required: [true, 'Due date is required'],
        },
        paymentMethod: {
            type: String,
            enum: ['cash', 'bank_transfer', 'credit_card', 'cheque', 'other'],
        },
        paymentDate: {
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

invoiceSchema.pre('save', async function () {
    if (!this.invoiceNumber) {
        const count = await mongoose.model('Invoice').countDocuments();
        this.invoiceNumber = `INV-${String(count + 1).padStart(6, '0')}`;
    }
    this.taxAmount = (this.subtotal * this.taxRate) / 100;
    this.total = this.subtotal + this.taxAmount - (this.discount || 0);
    this.balance = this.total - (this.amountPaid || 0);
});

module.exports = mongoose.model('Invoice', invoiceSchema);
