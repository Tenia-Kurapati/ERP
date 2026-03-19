const Invoice = require('../models/Invoice');
const SalesOrder = require('../models/SalesOrder');
const { paginate } = require('./productController');

/**
 * @route   GET /api/invoices
 * @access  Private (Admin, Sales)
 */
const getInvoices = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, sort = 'createdAt', order = 'desc', status: rawStatus, search: rawSearch } = req.query;
        const search = typeof rawSearch === 'string' ? rawSearch : '';
        const status = typeof rawStatus === 'string' ? rawStatus : '';
        const query = {};

        if (status) query.status = status;
        if (search) {
            query.$or = [
                { invoiceNumber: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

        const [data, total] = await Promise.all([
            Invoice.find(query)
                .populate('customer', 'name contact')
                .populate('salesOrder', 'orderNumber status')
                .populate('createdBy', 'name email')
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit)),
            Invoice.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            data,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   GET /api/invoices/:id
 * @access  Private
 */
const getInvoiceById = async (req, res, next) => {
    try {
        const invoice = await Invoice.findById(req.params.id)
            .populate('customer', 'name contact address taxId')
            .populate('salesOrder', 'orderNumber status totalPrice')
            .populate('items.product', 'title SKU unit')
            .populate('createdBy', 'name email');

        if (!invoice) {
            return res.status(404).json({ success: false, message: 'Invoice not found' });
        }
        res.status(200).json({ success: true, data: invoice });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/invoices
 * @access  Private (Admin, Sales)
 */
const createInvoice = async (req, res, next) => {
    try {
        // Validate the referenced sales order
        const salesOrder = await SalesOrder.findById(req.body.salesOrder);
        if (!salesOrder) {
            return res.status(404).json({ success: false, message: 'Sales order not found' });
        }

        if (salesOrder.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot create invoice for a cancelled sales order',
            });
        }

        // Check if invoice already exists for this sales order
        const existingInvoice = await Invoice.findOne({ salesOrder: req.body.salesOrder, status: { $ne: 'cancelled' } });
        if (existingInvoice) {
            return res.status(409).json({
                success: false,
                message: `Invoice already exists for this sales order: ${existingInvoice.invoiceNumber}`,
            });
        }

        const invoice = await Invoice.create({ ...req.body, createdBy: req.user.id });

        const populated = await Invoice.findById(invoice._id)
            .populate('customer', 'name contact')
            .populate('salesOrder', 'orderNumber');

        res.status(201).json({ success: true, message: 'Invoice created', data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/invoices/:id
 * @desc    Update invoice (e.g., mark as paid, update status)
 * @access  Private (Admin, Sales)
 */
const updateInvoice = async (req, res, next) => {
    try {
        const existing = await Invoice.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Invoice not found' });
        }

        if (existing.status === 'cancelled') {
            return res.status(400).json({ success: false, message: 'Cannot update a cancelled invoice' });
        }

        const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })
            .populate('customer', 'name contact')
            .populate('salesOrder', 'orderNumber');

        res.status(200).json({ success: true, message: 'Invoice updated', data: invoice });
    } catch (err) {
        next(err);
    }
};

module.exports = { getInvoices, getInvoiceById, createInvoice, updateInvoice };
