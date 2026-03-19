const express = require('express');
const router = express.Router();
const {
    getCustomers, getCustomerById, createCustomer, updateCustomer, deleteCustomer,
} = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');

/**
 * @swagger
 * tags:
 *   name: Customers
 *   description: Customer management
 */

/**
 * @swagger
 * /api/customers:
 *   get:
 *     summary: Get all customers (Admin/Sales)
 *     tags: [Customers]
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
 *         description: Paginated customer list
 */
router.get('/', protect, authorize('admin', 'sales'), getCustomers);
router.get('/:id', protect, authorize('admin', 'sales'), getCustomerById);

/**
 * @swagger
 * /api/customers:
 *   post:
 *     summary: Create a new customer (Admin/Sales)
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Customer'
 *     responses:
 *       201:
 *         description: Customer created
 */
router.post('/', protect, authorize('admin', 'sales'), validate(schemas.customer), createCustomer);
router.put('/:id', protect, authorize('admin', 'sales'), validate(schemas.customer), updateCustomer);
router.delete('/:id', protect, authorize('admin'), deleteCustomer);

module.exports = router;
