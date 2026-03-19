const GRN = require('../models/GRN');
const PurchaseOrder = require('../models/PurchaseOrder');
const Product = require('../models/Product');

/**
 * @route   GET /api/grn
 * @access  Private (Admin, Purchase, Inventory)
 */
const getGRNs = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, sort = 'createdAt', order = 'desc', search: rawSearch } = req.query;
        const search = typeof rawSearch === 'string' ? rawSearch : '';
        const query = {};

        if (search) query.grnNumber = { $regex: search, $options: 'i' };

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

        const [data, total] = await Promise.all([
            GRN.find(query)
                .populate('purchaseOrder', 'orderNumber supplier status')
                .populate('items.product', 'title SKU')
                .populate('receivedBy', 'name email')
                .sort(sortObj)
                .skip(skip)
                .limit(parseInt(limit)),
            GRN.countDocuments(query),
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
 * @route   GET /api/grn/:id
 * @access  Private
 */
const getGRNById = async (req, res, next) => {
    try {
        const grn = await GRN.findById(req.params.id)
            .populate({
                path: 'purchaseOrder',
                populate: { path: 'supplier', select: 'name contact' },
            })
            .populate('items.product', 'title SKU unit')
            .populate('receivedBy', 'name email');

        if (!grn) {
            return res.status(404).json({ success: false, message: 'GRN not found' });
        }
        res.status(200).json({ success: true, data: grn });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/grn
 * @desc    Create GRN and update stock + PO received quantities
 * @access  Private (Admin, Purchase, Inventory)
 */
const createGRN = async (req, res, next) => {
    try {
        const { purchaseOrder: poId, items = [] } = req.body;
        if (!Array.isArray(items)) {
            return res.status(400).json({ success: false, message: 'Items must be an array' });
        }

        // Validate purchase order exists
        const purchaseOrder = await PurchaseOrder.findById(poId);
        if (!purchaseOrder) {
            return res.status(404).json({ success: false, message: 'Purchase order not found' });
        }

        if (purchaseOrder.status === 'cancelled') {
            return res.status(400).json({
                success: false,
                message: 'Cannot create GRN for a cancelled purchase order',
            });
        }

        if (purchaseOrder.status === 'fully_received') {
            return res.status(400).json({
                success: false,
                message: 'Purchase order is already fully received',
            });
        }

        // Create the GRN
        const grn = await GRN.create({
            ...req.body,
            receivedBy: req.user.id,
            status: 'processed',
        });

        // Update stock for each received item and update PO
        let totalReceived = 0;
        let totalOrdered = 0;

        for (const item of items) {
            if (item.receivedQuantity > 0) {
                // Increase product stock
                await Product.findByIdAndUpdate(item.product, {
                    $inc: { stock: item.receivedQuantity },
                });

                // Update received quantity in PO
                await PurchaseOrder.updateOne(
                    { _id: poId, 'products.product': item.product },
                    { $inc: { 'products.$.receivedQuantity': item.receivedQuantity } }
                );
            }
            totalReceived += item.receivedQuantity;
            totalOrdered += item.orderedQuantity;
        }

        // Update PO status
        const updatedPO = await PurchaseOrder.findById(poId);
        const allFullyReceived = updatedPO.products.every(
            (p) => p.receivedQuantity >= p.quantity
        );
        const anyReceived = updatedPO.products.some((p) => p.receivedQuantity > 0);

        let newStatus = updatedPO.status;
        if (allFullyReceived) newStatus = 'fully_received';
        else if (anyReceived) newStatus = 'partially_received';

        await PurchaseOrder.findByIdAndUpdate(poId, { status: newStatus });

        const populated = await GRN.findById(grn._id)
            .populate('purchaseOrder', 'orderNumber')
            .populate('items.product', 'title SKU');

        res.status(201).json({ success: true, message: 'GRN created and stock updated', data: populated });
    } catch (err) {
        next(err);
    }
};

module.exports = { getGRNs, getGRNById, createGRN };
