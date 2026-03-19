const Supplier = require('../models/Supplier');
const { paginate } = require('./productController');

/**
 * @route   GET /api/suppliers
 * @access  Private (Admin, Purchase)
 */
const getSuppliers = async (req, res, next) => {
    try {
        const { page, limit, search: rawSearch, sort, order } = req.query;
        const search = typeof rawSearch === 'string' ? rawSearch : '';
        const query = { isActive: true };

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { 'contact.email': { $regex: search, $options: 'i' } },
                { 'contact.phone': { $regex: search, $options: 'i' } },
                { 'address.city': { $regex: search, $options: 'i' } },
            ];
        }

        const result = await paginate(Supplier, query, { page, limit, sort, order });
        res.status(200).json({ success: true, ...result });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   GET /api/suppliers/:id
 * @access  Private
 */
const getSupplierById = async (req, res, next) => {
    try {
        const supplier = await Supplier.findById(req.params.id);
        if (!supplier) {
            return res.status(404).json({ success: false, message: 'Supplier not found' });
        }
        res.status(200).json({ success: true, data: supplier });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/suppliers
 * @access  Private (Admin, Purchase)
 */
const createSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.create(req.body);
        res.status(201).json({ success: true, message: 'Supplier created', data: supplier });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/suppliers/:id
 * @access  Private (Admin, Purchase)
 */
const updateSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!supplier) {
            return res.status(404).json({ success: false, message: 'Supplier not found' });
        }
        res.status(200).json({ success: true, message: 'Supplier updated', data: supplier });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   DELETE /api/suppliers/:id
 * @access  Private (Admin only)
 */
const deleteSupplier = async (req, res, next) => {
    try {
        const supplier = await Supplier.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );
        if (!supplier) {
            return res.status(404).json({ success: false, message: 'Supplier not found' });
        }
        res.status(200).json({ success: true, message: 'Supplier deactivated' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier };
