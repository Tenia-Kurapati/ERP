const express = require('express');
const router = express.Router();
const { getInvoices, getInvoiceById, createInvoice, updateInvoice } = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: Invoices
 *   description: Invoice management linked to sales orders
 */

/**
 * @swagger
 * /api/invoices:
 *   get:
 *     summary: Get all invoices (Admin/Sales)
 *     tags: [Invoices]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, sent, partially_paid, paid, overdue, cancelled]
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search by invoice number
 *     responses:
 *       200:
 *         description: Paginated invoice list
 */
router.get('/', protect, authorize('admin', 'sales'), getInvoices);

/**
 * @swagger
 * /api/invoices/{id}:
 *   get:
 *     summary: Get invoice by ID with full details
 *     tags: [Invoices]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Invoice details
 */
router.get('/:id', protect, authorize('admin', 'sales'), getInvoiceById);

/**
 * @swagger
 * /api/invoices:
 *   post:
 *     summary: Create an invoice from a sales order (Admin/Sales)
 *     tags: [Invoices]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [salesOrder, customer, subtotal, total, dueDate]
 *             properties:
 *               salesOrder: { type: string }
 *               customer: { type: string }
 *               subtotal: { type: number }
 *               taxRate: { type: number, minimum: 0, maximum: 100 }
 *               discount: { type: number }
 *               total: { type: number }
 *               dueDate: { type: string, format: date }
 *               paymentMethod:
 *                 type: string
 *                 enum: [cash, bank_transfer, credit_card, cheque, other]
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: Invoice created
 *       409:
 *         description: Invoice already exists for this sales order
 */
router.post('/', protect, authorize('admin', 'sales'), validate(schemas.invoice), createInvoice);

/**
 * @swagger
 * /api/invoices/{id}:
 *   put:
 *     summary: Update invoice (mark payment, change status)
 *     tags: [Invoices]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Invoice updated
 */
router.put('/:id', protect, authorize('admin', 'sales'), updateInvoice);

module.exports = router;
