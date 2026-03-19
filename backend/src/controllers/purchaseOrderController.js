const PurchaseOrder = require('../models/PurchaseOrder');
const Product = require('../models/Product');

/**
 * @route   GET /api/purchase-orders
 * @access  Private (Admin, Purchase)
 */
const getPurchaseOrders = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, sort = 'createdAt', order = 'desc', status: rawStatus, search: rawSearch } = req.query;
        const search = typeof rawSearch === 'string' ? rawSearch : '';
        const status = typeof rawStatus === 'string' ? rawStatus : '';
        const query = {};

        if (status) query.status = status;
        if (search) query.orderNumber = { $regex: search, $options: 'i' };

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

        const [data, total] = await Promise.all([
            PurchaseOrder.find(query)
                .populate('supplier', 'name contact')
                .populate('products.product', 'title SKU')
                .populate('createdBy', 'name email')
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit)),
            PurchaseOrder.countDocuments(query),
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
 * @route   GET /api/purchase-orders/:id
 * @access  Private
 */
const getPurchaseOrderById = async (req, res, next) => {
    try {
        const order = await PurchaseOrder.findById(req.params.id)
            .populate('supplier', 'name contact address paymentTerms')
            .populate('products.product', 'title SKU price unit')
            .populate('createdBy', 'name email');

        if (!order) {
            return res.status(404).json({ success: false, message: 'Purchase order not found' });
        }
        res.status(200).json({ success: true, data: order });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/purchase-orders
 * @access  Private (Admin, Purchase)
 */
const createPurchaseOrder = async (req, res, next) => {
    try {
        const order = await PurchaseOrder.create({ ...req.body, createdBy: req.user.id });
        const populated = await PurchaseOrder.findById(order._id)
            .populate('supplier', 'name contact')
            .populate('products.product', 'title SKU');

        res.status(201).json({ success: true, message: 'Purchase order created', data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/purchase-orders/:id
 * @access  Private (Admin, Purchase)
 */
const updatePurchaseOrder = async (req, res, next) => {
    try {
        const existing = await PurchaseOrder.findById(req.params.id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Purchase order not found' });
        }

        if (existing.status === 'cancelled') {
            return res.status(400).json({ success: false, message: 'Cannot update a cancelled purchase order' });
        }

        const order = await PurchaseOrder.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })
            .populate('supplier', 'name contact')
            .populate('products.product', 'title SKU');

        res.status(200).json({ success: true, message: 'Purchase order updated', data: order });
    } catch (err) {
        next(err);
    }
};

module.exports = { getPurchaseOrders, getPurchaseOrderById, createPurchaseOrder, updatePurchaseOrder };
