/**
 * Unit Tests: Product Controller
 */
process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.NODE_ENV = 'test';

const productController = require('../src/controllers/productController');

jest.mock('../src/models/Product');
const Product = require('../src/models/Product');

const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};
const mockNext = jest.fn();

describe('Product Controller', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('getProducts()', () => {
        it('should return paginated products', async () => {
            const mockProducts = [
                { _id: '1', title: 'Product A', SKU: 'SKU-001', price: 100, stock: 50 },
                { _id: '2', title: 'Product B', SKU: 'SKU-002', price: 200, stock: 20 },
            ];

            Product.find.mockReturnValue({
                sort: jest.fn().mockReturnValue({
                    skip: jest.fn().mockReturnValue({
                        limit: jest.fn().mockResolvedValue(mockProducts),
                    }),
                }),
            });
            Product.countDocuments.mockResolvedValue(2);

            const req = { query: { page: '1', limit: '10' } };
            const res = mockResponse();

            await productController.getProducts(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(200);
            const responseBody = res.json.mock.calls[0][0];
            expect(responseBody.success).toBe(true);
            expect(responseBody.data).toHaveLength(2);
            expect(responseBody.pagination).toBeDefined();
            expect(responseBody.pagination.total).toBe(2);
        });
    });

    describe('getProductById()', () => {
        it('should return 404 if product not found', async () => {
            Product.findById.mockResolvedValue(null);

            const req = { params: { id: '507f1f77bcf86cd799439011' } };
            const res = mockResponse();

            await productController.getProductById(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json.mock.calls[0][0].success).toBe(false);
        });

        it('should return 200 with product data if found', async () => {
            const product = { _id: '1', title: 'Test Product', SKU: 'TST-001', price: 99.99 };
            Product.findById.mockResolvedValue(product);

            const req = { params: { id: '507f1f77bcf86cd799439011' } };
            const res = mockResponse();

            await productController.getProductById(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json.mock.calls[0][0].data).toEqual(product);
        });
    });

    describe('createProduct()', () => {
        it('should create and return a product with 201', async () => {
            const newProduct = { _id: 'new-id', title: 'New Product', SKU: 'NEW-001', price: 150 };
            Product.create.mockResolvedValue(newProduct);

            const req = { body: { title: 'New Product', SKU: 'NEW-001', price: 150 } };
            const res = mockResponse();

            await productController.createProduct(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json.mock.calls[0][0].success).toBe(true);
            expect(res.json.mock.calls[0][0].data).toEqual(newProduct);
        });
    });

    describe('deleteProduct()', () => {
        it('should soft-delete a product', async () => {
            Product.findByIdAndUpdate.mockResolvedValue({ _id: '1', isActive: false });

            const req = { params: { id: '507f1f77bcf86cd799439011' } };
            const res = mockResponse();

            await productController.deleteProduct(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json.mock.calls[0][0].message).toContain('soft delete');
        });

        it('should return 404 if product not found for delete', async () => {
            Product.findByIdAndUpdate.mockResolvedValue(null);

            const req = { params: { id: 'nonexistent-id' } };
            const res = mockResponse();

            await productController.deleteProduct(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(404);
        });
    });
});
