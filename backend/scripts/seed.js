const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Customer = require('../src/models/Customer');
const Supplier = require('../src/models/Supplier');
const SalesOrder = require('../src/models/SalesOrder');
const PurchaseOrder = require('../src/models/PurchaseOrder');
const GRN = require('../src/models/GRN');
const Invoice = require('../src/models/Invoice');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ERP';

const seedData = async () => {
    try {
        console.log('🚀 Starting Database Seeding...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Promise.all([
            User.deleteMany({}),
            Product.deleteMany({}),
            Customer.deleteMany({}),
            Supplier.deleteMany({}),
            SalesOrder.deleteMany({}),
            PurchaseOrder.deleteMany({}),
            GRN.deleteMany({}),
            Invoice.deleteMany({}),
        ]);
        console.log('🗑️  Cleared existing collections');

        // 1. Create Users
        const users = await User.create([
            { name: 'Admin User', email: 'admin@erp.com', password: 'password123', role: 'admin' },
            { name: 'Sales Manager', email: 'sales@erp.com', password: 'password123', role: 'sales' },
            { name: 'Purchase Officer', email: 'purchase@erp.com', password: 'password123', role: 'purchase' },
            { name: 'Inventory Clerk', email: 'inventory@erp.com', password: 'password123', role: 'inventory' },
        ]);
        console.log(`👤 Created ${users.length} Users`);

        // 2. Create Suppliers
        const suppliers = await Supplier.create([
            { name: 'TechWorld Solutions', contact: { email: 'orders@techworld.com', phone: '+91 9876543210' }, address: { street: '123 Electronic City', city: 'Bangalore', state: 'Karnataka', country: 'India', postalCode: '560100' }, rating: 5, paymentTerms: 'Net 30' },
            { name: 'Global Logistics Corp', contact: { email: 'shipping@globallogistics.com', phone: '+91 8887776660' }, address: { street: 'Industrial Area Phase 2', city: 'Mumbai', state: 'Maharashtra', country: 'India', postalCode: '400001' }, rating: 4 },
            { name: 'Prime Stationery Ltd', contact: { email: 'sales@primestationery.co.in', phone: '+91 7776665551' }, address: { street: '78 Paper Mill Rd', city: 'Chennai', state: 'Tamil Nadu', country: 'India', postalCode: '600001' }, rating: 3 },
            { name: 'Elite Furniture Hub', contact: { email: 'info@elitefurniture.com', phone: '+91 9991112223' }, address: { street: 'Furniture Market', city: 'Delhi', state: 'Delhi', country: 'India', postalCode: '110001' }, rating: 5 },
            { name: 'QuickServe Chemicals', contact: { email: 'contact@quickserve.com', phone: '+91 5554443332' }, address: { street: 'Chemical Plot 45', city: 'Pune', state: 'Maharashtra', country: 'India', postalCode: '411001' }, rating: 2 },
        ]);
        console.log(`🏢 Created ${suppliers.length} Suppliers`);

        // 3. Create Customers
        const customers = await Customer.create([
            { name: 'Retail King Enterprises', contact: { email: 'purchasing@retailking.com', phone: '+91 1234567890' }, address: { city: 'Hyderabad', state: 'Telangana', country: 'India' }, creditLimit: 100000 },
            { name: 'Small Town Traders', contact: { email: 'info@smalltown.in', phone: '+91 5556667778' }, address: { city: 'Indore', state: 'Madhya Pradesh', country: 'India' }, creditLimit: 25000 },
            { name: 'Metro Corporates LLC', contact: { email: 'admin@metrocorp.com', phone: '+91 9191929293' }, address: { city: 'Mumbai', state: 'Maharashtra', country: 'India' }, creditLimit: 500000 },
            { name: 'Sunshine Schools Group', contact: { email: 'office@sunshineschools.org', phone: '+91 1122334455' }, address: { city: 'Bangalore', state: 'Karnataka', country: 'India' }, creditLimit: 75000 },
            { name: 'NextGen Hospitals', contact: { email: 'ops@nextgenhealth.com', phone: '+91 9900887766' }, address: { city: 'Kolkata', state: 'West Bengal', country: 'India' }, creditLimit: 200000 },
        ]);
        console.log(`👥 Created ${customers.length} Customers`);

        // 4. Create Products
        const products = await Product.create([
            { title: 'MacBook Pro M3 14"', SKU: 'LAP-MBP-14-M3', description: 'Apple M3 chip, 16GB RAM, 512GB SSD', price: 169900, stock: 15, reorderLevel: 5, category: 'Laptops', unit: 'pcs' },
            { title: 'Dell UltraSharp 27 Monitor', SKU: 'MON-DELL-U27-4K', price: 55000, stock: 25, reorderLevel: 10, category: 'Monitors' },
            { title: 'Logitech MX Master 3S', SKU: 'ACC-LOGI-MX3S', price: 9500, stock: 50, reorderLevel: 15, category: 'Accessories' },
            { title: 'A4 Printing Paper (Pack of 500)', SKU: 'STA-PAPER-A4-500', price: 350, stock: 200, reorderLevel: 50, category: 'Stationery', unit: 'rims' },
            { title: 'Industrial Storage Rack', SKU: 'FUR-IND-RACK-01', price: 12000, stock: 8, reorderLevel: 3, category: 'Furniture' },
            { title: 'Bluetooth Keyboard K380', SKU: 'ACC-LOGI-K380', price: 2800, stock: 40, reorderLevel: 10, category: 'Accessories' },
            { title: 'Wireless Access Point AC2200', SKU: 'NET-WAP-AC2200', price: 14500, stock: 12, reorderLevel: 5, category: 'Networking' },
            { title: 'Executive Leather Chair', SKU: 'FUR-EXEC-CHR-BLK', price: 18500, stock: 6, reorderLevel: 4, category: 'Furniture' },
            { title: 'USB-C Hub (7-in-1)', SKU: 'ACC-HUB-7IN1', price: 4200, stock: 75, reorderLevel: 20, category: 'Accessories' },
            { title: 'Whiteboard 4x3 Feet', SKU: 'STA-WHT-BRD-43', price: 2200, stock: 20, reorderLevel: 5, category: 'Stationery' },
        ]);
        console.log(`📦 Created ${products.length} Products`);

        // 5. Create Sample Purchase Orders
        for (const po of [
            {
                supplier: suppliers[0]._id,
                products: [
                    { product: products[0]._id, quantity: 10, unitCost: 150000 },
                    { product: products[1]._id, quantity: 5, unitCost: 45000 },
                ],
                status: 'ordered',
                createdBy: users[2]._id,
            },
            {
                supplier: suppliers[2]._id,
                products: [
                    { product: products[3]._id, quantity: 100, unitCost: 280 },
                ],
                status: 'draft',
                createdBy: users[2]._id,
            }
        ]) {
            await PurchaseOrder.create(po);
        }
        console.log(`📥 Created Sample Purchase Orders`);

        // 6. Create Sample Sales Orders
        const salesOrders = [];
        for (const so of [
            {
                customer: customers[0]._id,
                products: [
                    { product: products[0]._id, quantity: 1, unitPrice: 169900 },
                    { product: products[2]._id, quantity: 2, unitPrice: 9500 },
                ],
                status: 'confirmed',
                tax: 32292, // ~18% GST (mock)
                createdBy: users[1]._id,
            },
            {
                customer: customers[2]._id,
                products: [
                    { product: products[1]._id, quantity: 5, unitPrice: 55000 },
                ],
                status: 'pending',
                createdBy: users[1]._id,
            }
        ]) {
            salesOrders.push(await SalesOrder.create(so));
        }
        console.log(`🛒 Created Sample Sales Orders`);

        // 7. Create an Invoice for the confirmed sales order
        for (const inv of [
            {
                salesOrder: salesOrders[0]._id,
                customer: customers[0]._id,
                items: [
                    { description: 'MacBook Pro M3 14"', quantity: 1, unitPrice: 169900 },
                    { description: 'Logitech MX Master 3S', quantity: 2, unitPrice: 9500 },
                ],
                subtotal: 188900,
                taxRate: 18,
                taxAmount: 34002,
                total: 222902,
                amountPaid: 0,
                balance: 222902,
                status: 'sent',
                dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
                createdBy: users[1]._id,
            }
        ]) {
            await Invoice.create(inv);
        }
        console.log(`🧾 Created Sample Invoices`);

        console.log('✅ Database Seeding Completed Successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error Seeding Database:');
        if (err.errors) {
            Object.keys(err.errors).forEach(key => {
                console.error(`Field ${key}: ${err.errors[key].message}`);
            });
        } else {
            console.error(err.message || err);
        }
        process.exit(1);
    }
};

seedData();
