const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./src/models/Product');
const Customer = require('./src/models/Customer');
const SalesOrder = require('./src/models/SalesOrder');

dotenv.config();

const productsData = Array.from({ length: 15 }, (_, i) => ({
    title: `Premium Product ${i + 1}`,
    SKU: `PRD-100${i + 1}`,
    description: `High quality premium product description for item ${i + 1}`,
    price: Math.floor(Math.random() * 5000) + 100,
    stock: Math.floor(Math.random() * 200) + 10,
    reorderLevel: 20,
    category: i % 2 === 0 ? 'Electronics' : 'Furniture',
    unit: 'pcs'
}));

const customersData = Array.from({ length: 15 }, (_, i) => ({
    name: `Enterprise Client ${i + 1} Ltd`,
    contact: {
        email: `contact${i + 1}@enterprise.com`,
        phone: `+91-98765${Math.floor(Math.random() * 90000 + 10000)}`
    },
    address: {
        street: `${Math.floor(Math.random() * 100) + 1} Tech Park Ave`,
        city: ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad'][i % 5],
        state: 'State',
        country: 'India',
        postalCode: '400001'
    },
    taxId: `GSTIN100${i + 1}XX`,
    creditLimit: Math.floor(Math.random() * 100000) + 10000
}));

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data for these collections (optional, but good for clean seeding)
        await Product.deleteMany({});
        await Customer.deleteMany({});
        await SalesOrder.deleteMany({});
        console.log('🗑️  Cleaned existing Products, Customers, and SalesOrders');

        // Seed Products
        const createdProducts = await Product.create(productsData);
        console.log(`📦 Seeded ${createdProducts.length} Products`);

        // Seed Customers
        const createdCustomers = await Customer.create(customersData);
        console.log(`🧑‍💼 Seeded ${createdCustomers.length} Customers`);

        // Seed Sales Orders (Need to reference the created Products and Customers)
        const salesOrdersData = Array.from({ length: 15 }, (_, i) => {
            const randomCustomer = createdCustomers[Math.floor(Math.random() * createdCustomers.length)];
            const randomProduct1 = createdProducts[Math.floor(Math.random() * createdProducts.length)];
            const randomProduct2 = createdProducts[Math.floor(Math.random() * createdProducts.length)];

            return {
                customer: randomCustomer._id,
                products: [
                    {
                        product: randomProduct1._id,
                        quantity: Math.floor(Math.random() * 5) + 1,
                        unitPrice: randomProduct1.price,
                        discount: Math.floor(Math.random() * 10)
                    },
                    {
                        product: randomProduct2._id,
                        quantity: Math.floor(Math.random() * 3) + 1,
                        unitPrice: randomProduct2.price,
                        discount: 0
                    }
                ],
                status: ['pending', 'confirmed', 'shipped', 'delivered'][i % 4],
                shippingAddress: randomCustomer.address.street + ', ' + randomCustomer.address.city,
                notes: `Automated seed order #${i + 1}`,
                expectedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // + 7 days
            };
        });

        const createdSalesOrders = [];
        for (const orderData of salesOrdersData) {
            const order = await SalesOrder.create(orderData);
            createdSalesOrders.push(order);
        }
        console.log(`🛒 Seeded ${createdSalesOrders.length} Sales Orders`);

        console.log('🎉 Seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
};

seedDatabase();
