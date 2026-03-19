const express = require('express');
const router = express.Router();
const {
    getSuppliers, getSupplierById, createSupplier, updateSupplier, deleteSupplier,
} = require('../controllers/supplierController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: Suppliers
 *   description: Supplier management
 */

/**
 * @swagger
 * /api/suppliers:
 *   get:
 *     summary: Get all suppliers (Admin/Purchase)
 *     tags: [Suppliers]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated supplier list
 */
router.get('/', protect, authorize('admin', 'purchase'), getSuppliers);
router.get('/:id', protect, authorize('admin', 'purchase'), getSupplierById);
router.post('/', protect, authorize('admin', 'purchase'), validate(schemas.supplier), createSupplier);
router.put('/:id', protect, authorize('admin', 'purchase'), validate(schemas.supplier), updateSupplier);
router.delete('/:id', protect, authorize('admin'), deleteSupplier);

module.exports = router;
