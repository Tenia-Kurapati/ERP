const Customer = require('../models/Customer');
const { paginate } = require('./productController');

/**
 * @route   GET /api/customers
 * @access  Private (Admin, Sales)
 */
const getCustomers = async (req, res, next) => {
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

        const result = await paginate(Customer, query, { page, limit, sort, order });
        res.status(200).json({ success: true, ...result });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   GET /api/customers/:id
 * @access  Private
 */
const getCustomerById = async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.status(200).json({ success: true, data: customer });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/customers
 * @access  Private (Admin, Sales)
 */
const createCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.create(req.body);
        res.status(201).json({ success: true, message: 'Customer created', data: customer });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/customers/:id
 * @access  Private (Admin, Sales)
 */
const updateCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.status(200).json({ success: true, message: 'Customer updated', data: customer });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   DELETE /api/customers/:id
 * @access  Private (Admin only)
 */
const deleteCustomer = async (req, res, next) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );
        if (!customer) {
            return res.status(404).json({ success: false, message: 'Customer not found' });
        }
        res.status(200).json({ success: true, message: 'Customer deactivated' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer };
