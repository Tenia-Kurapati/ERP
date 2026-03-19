const Product = require('../models/Product');

/**
 * Helper: Build paginated response
 */
const paginate = async (Model, query, options) => {
    const { page = 1, limit = 10, sort = 'createdAt', order = 'desc' } = options;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

    const [data, total] = await Promise.all([
        Model.find(query).sort(sortObj).skip(skip).limit(parseInt(limit)),
        Model.countDocuments(query),
    ]);

    return {
        data,
        pagination: {
            total,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(total / parseInt(limit)),
        },
    };
};

/**
 * @route   GET /api/products
 * @access  Private (All roles)
 */
const getProducts = async (req, res, next) => {
    try {
        const { page, limit, search: rawSearch, sort, order, category: rawCat, lowStock } = req.query;
        const search = typeof rawSearch === 'string' ? rawSearch : '';
        const category = typeof rawCat === 'string' ? rawCat : '';
        const query = { isActive: true };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { SKU: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } },
            ];
        }

        if (category) query.category = { $regex: category, $options: 'i' };
        if (lowStock === 'true') query.$expr = { $lte: ['$stock', '$reorderLevel'] };

        const result = await paginate(Product, query, { page, limit, sort, order });

        res.status(200).json({ success: true, ...result });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   GET /api/products/:id
 * @access  Private
 */
const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.status(200).json({ success: true, data: product });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   POST /api/products
 * @access  Private (Admin, Inventory)
 */
const createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({ success: true, message: 'Product created', data: product });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/products/:id
 * @access  Private (Admin, Inventory)
 */
const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.status(200).json({ success: true, message: 'Product updated', data: product });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   DELETE /api/products/:id
 * @access  Private (Admin only)
 */
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.status(200).json({ success: true, message: 'Product deactivated (soft delete)' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, paginate };
