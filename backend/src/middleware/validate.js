const Joi = require('joi');

/**
 * Generic Joi validation middleware factory
 * @param {Object} schema - Joi validation schema
 * @param {string} [source='body'] - Request property to validate ('body', 'query', 'params')
 */
const validate = (schema, source = 'body') => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,      // collect all errors, not just first
            stripUnknown: true,     // remove unknown fields
        });

        if (error) {
            const errors = error.details.map((d) => ({
                field: d.path.join('.'),
                message: d.message.replace(/['"]/g, ''),
            }));
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors,
            });
        }

        req[source] = value; // Replace with sanitized value
        next();
    };
};

// ─── Validation Schemas ───────────────────────────────────────────────────────

const schemas = {
    // Auth
    register: Joi.object({
        name: Joi.string().min(2).max(100).required(),
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        role: Joi.string().valid('admin', 'sales', 'purchase', 'inventory'),
    }),

    login: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
    }),

    // Product
    product: Joi.object({
        title: Joi.string().max(200).required(),
        SKU: Joi.string().uppercase().required(),
        description: Joi.string().max(1000).optional(),
        price: Joi.number().min(0).required(),
        stock: Joi.number().integer().min(0).optional(),
        reorderLevel: Joi.number().integer().min(0).optional(),
        category: Joi.string().optional(),
        unit: Joi.string().optional(),
        isActive: Joi.boolean().optional(),
    }),

    productUpdate: Joi.object({
        title: Joi.string().max(200).optional(),
        SKU: Joi.string().uppercase().optional(),
        description: Joi.string().max(1000).optional(),
        price: Joi.number().min(0).optional(),
        stock: Joi.number().integer().min(0).optional(),
        reorderLevel: Joi.number().integer().min(0).optional(),
        category: Joi.string().optional(),
        unit: Joi.string().optional(),
        isActive: Joi.boolean().optional(),
    }),

    // Customer
    customer: Joi.object({
        name: Joi.string().max(150).required(),
        contact: Joi.object({
            email: Joi.string().email().optional(),
            phone: Joi.string().optional(),
        }).optional(),
        address: Joi.object({
            street: Joi.string().optional(),
            city: Joi.string().optional(),
            state: Joi.string().optional(),
            country: Joi.string().optional(),
            postalCode: Joi.string().optional(),
        }).optional(),
        taxId: Joi.string().optional(),
        creditLimit: Joi.number().min(0).optional(),
        notes: Joi.string().optional(),
        isActive: Joi.boolean().optional(),
    }),

    // Supplier
    supplier: Joi.object({
        name: Joi.string().max(150).required(),
        contact: Joi.object({
            email: Joi.string().email().optional(),
            phone: Joi.string().optional(),
        }).optional(),
        address: Joi.object({
            street: Joi.string().optional(),
            city: Joi.string().optional(),
            state: Joi.string().optional(),
            country: Joi.string().optional(),
            postalCode: Joi.string().optional(),
        }).optional(),
        taxId: Joi.string().optional(),
        paymentTerms: Joi.string().optional(),
        rating: Joi.number().min(1).max(5).optional(),
        notes: Joi.string().optional(),
        isActive: Joi.boolean().optional(),
    }),

    // Sales Order
    salesOrder: Joi.object({
        customer: Joi.string().hex().length(24).required(),
        products: Joi.array().items(
            Joi.object({
                product: Joi.string().hex().length(24).required(),
                quantity: Joi.number().integer().min(1).required(),
                unitPrice: Joi.number().min(0).required(),
                discount: Joi.number().min(0).max(100).optional(),
            })
        ).min(1).required(),
        status: Joi.string().valid('pending', 'confirmed', 'shipped', 'delivered', 'cancelled').optional(),
        discount: Joi.number().min(0).optional(),
        tax: Joi.number().min(0).optional(),
        shippingAddress: Joi.string().optional(),
        notes: Joi.string().optional(),
        expectedDeliveryDate: Joi.date().optional(),
    }),

    salesOrderUpdate: Joi.object({
        status: Joi.string().valid('pending', 'confirmed', 'shipped', 'delivered', 'cancelled').optional(),
        discount: Joi.number().min(0).optional(),
        tax: Joi.number().min(0).optional(),
        shippingAddress: Joi.string().optional(),
        notes: Joi.string().optional(),
        expectedDeliveryDate: Joi.date().optional(),
    }),

    // Purchase Order
    purchaseOrder: Joi.object({
        supplier: Joi.string().hex().length(24).required(),
        products: Joi.array().items(
            Joi.object({
                product: Joi.string().hex().length(24).required(),
                quantity: Joi.number().integer().min(1).required(),
                unitCost: Joi.number().min(0).required(),
            })
        ).min(1).required(),
        status: Joi.string().valid('draft', 'ordered', 'partially_received', 'fully_received', 'cancelled').optional(),
        expectedDeliveryDate: Joi.date().optional(),
        notes: Joi.string().optional(),
    }),

    purchaseOrderUpdate: Joi.object({
        status: Joi.string().valid('draft', 'ordered', 'partially_received', 'fully_received', 'cancelled').optional(),
        expectedDeliveryDate: Joi.date().optional(),
        notes: Joi.string().optional(),
    }),

    // GRN
    grn: Joi.object({
        purchaseOrder: Joi.string().hex().length(24).required(),
        items: Joi.array().items(
            Joi.object({
                product: Joi.string().hex().length(24).required(),
                orderedQuantity: Joi.number().integer().min(1).required(),
                receivedQuantity: Joi.number().integer().min(0).required(),
                rejectedQuantity: Joi.number().integer().min(0).optional(),
                remarks: Joi.string().optional(),
            })
        ).min(1).required(),
        receivedDate: Joi.date().optional(),
        warehouse: Joi.string().optional(),
        notes: Joi.string().optional(),
    }),

    // Invoice
    invoice: Joi.object({
        salesOrder: Joi.string().hex().length(24).required(),
        customer: Joi.string().hex().length(24).required(),
        items: Joi.array().items(
            Joi.object({
                product: Joi.string().hex().length(24).optional(),
                description: Joi.string().optional(),
                quantity: Joi.number().min(0).required(),
                unitPrice: Joi.number().min(0).required(),
                discount: Joi.number().min(0).max(100).optional(),
                subtotal: Joi.number().min(0).optional(),
            })
        ).optional(),
        subtotal: Joi.number().min(0).required(),
        taxRate: Joi.number().min(0).max(100).optional(),
        discount: Joi.number().min(0).optional(),
        total: Joi.number().min(0).required(),
        dueDate: Joi.date().required(),
        paymentMethod: Joi.string().valid('cash', 'bank_transfer', 'credit_card', 'cheque', 'other').optional(),
        notes: Joi.string().optional(),
    }),

    // Pagination/Query
    pagination: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(10),
        search: Joi.string().optional(),
        sort: Joi.string().optional(),
        order: Joi.string().valid('asc', 'desc').default('desc'),
    }),
};

module.exports = { validate, schemas };
