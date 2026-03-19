const express = require('express');
const router = express.Router();
const { getGRNs, getGRNById, createGRN } = require('../controllers/grnController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: GRN
 *   description: Goods Received Notes - linked to purchase orders
 */

/**
 * @swagger
 * /api/grn:
 *   get:
 *     summary: Get all GRNs (Admin/Purchase/Inventory)
 *     tags: [GRN]
 *     responses:
 *       200:
 *         description: Paginated GRN list
 */
router.get('/', protect, authorize('admin', 'purchase', 'inventory'), getGRNs);
router.get('/:id', protect, authorize('admin', 'purchase', 'inventory'), getGRNById);

/**
 * @swagger
 * /api/grn:
 *   post:
 *     summary: Create a GRN and update stock levels automatically
 *     tags: [GRN]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [purchaseOrder, items]
 *             properties:
 *               purchaseOrder:
 *                 type: string
 *                 description: Purchase Order ID
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product: { type: string }
 *                     orderedQuantity: { type: integer }
 *                     receivedQuantity: { type: integer }
 *                     rejectedQuantity: { type: integer }
 *                     remarks: { type: string }
 *               warehouse: { type: string }
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: GRN created, stock levels updated, PO status updated
 */
router.post('/', protect, authorize('admin', 'purchase', 'inventory'), validate(schemas.grn), createGRN);

module.exports = router;
