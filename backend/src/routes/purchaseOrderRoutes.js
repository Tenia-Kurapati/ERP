const express = require('express');
const router = express.Router();
const {
    getPurchaseOrders, getPurchaseOrderById, createPurchaseOrder, updatePurchaseOrder,
} = require('../controllers/purchaseOrderController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: Purchase Orders
 *   description: Purchase order management
 */

/**
 * @swagger
 * /api/purchase-orders:
 *   get:
 *     summary: Get all purchase orders (Admin/Purchase)
 *     tags: [Purchase Orders]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, ordered, partially_received, fully_received, cancelled]
 *     responses:
 *       200:
 *         description: Paginated purchase orders
 */
router.get('/', protect, authorize('admin', 'purchase'), getPurchaseOrders);
router.get('/:id', protect, authorize('admin', 'purchase'), getPurchaseOrderById);
router.post('/', protect, authorize('admin', 'purchase'), validate(schemas.purchaseOrder), createPurchaseOrder);
router.put('/:id', protect, authorize('admin', 'purchase'), validate(schemas.purchaseOrderUpdate), updatePurchaseOrder);

module.exports = router;
