const SalesOrder = require('../models/SalesOrder');
const Product = require('../models/Product');
const { paginate } = require('./productController');

/**
 * @route   GET /api/sales-orders
 * @access  Private (Admin, Sales)
 */
const getSalesOrders = async (req, res, next) => {
    try {
        const { page, limit, sort, order, status: rawStatus, search: rawSearch } = req.query;
        const search = typeof rawSearch === 'string' ? rawSearch : '';
        const status = typeof rawStatus === 'string' ? rawStatus : '';
        const query = {};

        if (status) query.status = status;
        if (search) query.orderNumber = { $regex: search, $options: 'i' };

        const skip = (parseInt(page || 1) - 1) * parseInt(limit || 10);
        const sortObj = { [sort || 'createdAt']: order === 'asc' ? 1 : -1 };

        const [data, total] = await Promise.all([
            SalesOrder.find(query)
                .populate('customer', 'name contact')
                .populate('products.product', 'title SKU price')
                .populate('createdBy', 'name email')
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit || 10)),
            SalesOrder.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            data,
            pagination: {
                total,
                page: parseInt(page || 1),
                limit: parseInt(limit || 10),
                pages: Math.ceil(total / parseInt(limit || 10)),
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   GET /api/sales-orders/:id
 * @access  Private
 */
const getSalesOrderById = async (req, res, next) => {
    try {
        const order = await SalesOrder.findById(req.params.id)
            .populate('customer', 'name contact address')
            .populate('products.product', 'title SKU price unit')
            .populate('createdBy', 'name email');

        if (!order) {
            return res.status(404).json({ success: false, message: 'Sales order not found' });
        }
        res.status(200).json({ success: true, data: order });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/sales-orders
 * @access  Private (Admin, Sales)
 */
const createSalesOrder = async (req, res, next) => {
    try {
        // Verify products exist and check stock
        const productsArray = req.body.products || [];
        if (!Array.isArray(productsArray)) {
            return res.status(400).json({ success: false, message: 'Products must be an array' });
        }
        const productIds = productsArray.map((p) => p.product);
        const products = await Product.find({ _id: { $in: productIds }, isActive: true });

        if (products.length !== productIds.length) {
            return res.status(400).json({ success: false, message: 'One or more products not found or inactive' });
        }

        // Check stock availability
        for (const item of req.body.products) {
            const prod = products.find((p) => p._id.toString() === item.product);
            if (prod && prod.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for product: ${prod.title}. Available: ${prod.stock}`,
                });
            }
        }

        const salesOrder = await SalesOrder.create({
            ...req.body,
            createdBy: req.user.id,
        });

        // Deduct stock on confirmation
        if (req.body.status === 'confirmed') {
            for (const item of req.body.products) {
                await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
            }
        }

        const populated = await SalesOrder.findById(salesOrder._id)
            .populate('customer', 'name contact')
            .populate('products.product', 'title SKU');

        res.status(201).json({ success: true, message: 'Sales order created', data: populated });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/sales-orders/:id
 * @access  Private (Admin, Sales)
 */
const updateSalesOrder = async (req, res, next) => {
    try {
        const existingOrder = await SalesOrder.findById(req.params.id);
        if (!existingOrder) {
            return res.status(404).json({ success: false, message: 'Sales order not found' });
        }

        if (existingOrder.status === 'cancelled') {
            return res.status(400).json({ success: false, message: 'Cannot update a cancelled order' });
        }

        // If status changes to confirmed, deduct stock
        if (req.body.status === 'confirmed' && existingOrder.status === 'pending') {
            for (const item of existingOrder.products) {
                await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
            }
        }

        // If cancelled, restore stock if was confirmed
        if (req.body.status === 'cancelled' && existingOrder.status === 'confirmed') {
            for (const item of existingOrder.products) {
                await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
            }
        }

        const order = await SalesOrder.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })
            .populate('customer', 'name contact')
            .populate('products.product', 'title SKU price');

        res.status(200).json({ success: true, message: 'Sales order updated', data: order });
    } catch (err) {
        next(err);
    }
};

module.exports = { getSalesOrders, getSalesOrderById, createSalesOrder, updateSalesOrder };
