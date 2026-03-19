const express = require('express');
const router = express.Router();
const {
    getProducts, getProductById, createProduct, updateProduct, deleteProduct,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product catalog management
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products with search, filtering, and pagination
 *     tags: [Products]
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
 *         description: Search by title, SKU, or category
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: lowStock
 *         schema: { type: boolean }
 *         description: Filter for products at or below reorder level
 *     responses:
 *       200:
 *         description: Paginated product list
 */
router.get('/', protect, getProducts);
router.get('/:id', protect, getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create a new product (Admin/Inventory)
 *     tags: [Products]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, SKU, price]
 *             properties:
 *               title: { type: string }
 *               SKU: { type: string }
 *               price: { type: number }
 *               stock: { type: integer }
 *               reorderLevel: { type: integer }
 *               category: { type: string }
 *               unit: { type: string }
 *     responses:
 *       201:
 *         description: Product created
 */
router.post('/', protect, authorize('admin', 'inventory'), validate(schemas.product), createProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Update a product (Admin/Inventory)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product updated
 */
router.put('/:id', protect, authorize('admin', 'inventory'), validate(schemas.productUpdate), updateProduct);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Soft delete a product (Admin only)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product deactivated
 */
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;
