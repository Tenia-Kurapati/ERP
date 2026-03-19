const express = require('express');
const router = express.Router();
const {
    getSalesOrders, getSalesOrderById, createSalesOrder, updateSalesOrder,
} = require('../controllers/salesOrderController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: Sales Orders
 *   description: Sales order lifecycle management
 */

/**
 * @swagger
 * /api/sales-orders:
 *   get:
 *     summary: Get all sales orders (Admin/Sales)
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, shipped, delivered, cancelled]
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search by order number
 *     responses:
 *       200:
 *         description: Paginated sales orders
 */
router.get('/', protect, authorize('admin', 'sales'), getSalesOrders);
router.get('/:id', protect, authorize('admin', 'sales'), getSalesOrderById);

/**
 * @swagger
 * /api/sales-orders:
 *   post:
 *     summary: Create a new sales order (Admin/Sales)
 *     tags: [Sales Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customer, products]
 *             properties:
 *               customer:
 *                 type: string
 *                 description: Customer ID
 *               products:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product: { type: string }
 *                     quantity: { type: integer }
 *                     unitPrice: { type: number }
 *                     discount: { type: number }
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed]
 *               discount: { type: number }
 *               tax: { type: number }
 *               shippingAddress: { type: string }
 *     responses:
 *       201:
 *         description: Sales order created
 */
router.post('/', protect, authorize('admin', 'sales'), validate(schemas.salesOrder), createSalesOrder);

/**
 * @swagger
 * /api/sales-orders/{id}:
 *   put:
 *     summary: Update sales order status (Admin/Sales)
 *     tags: [Sales Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Sales order updated
 */
router.put('/:id', protect, authorize('admin', 'sales'), validate(schemas.salesOrderUpdate), updateSalesOrder);

module.exports = router;
