/**
 * Unit Tests: Auth Controller
 * Tests register, login, and token generation logic
 * Uses mocked User model to avoid DB dependency
 */

// Mock environment variables
process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.JWT_EXPIRES_IN = '1d';
process.env.NODE_ENV = 'test';

const authController = require('../src/controllers/authController');

// Mock the User model
jest.mock('../src/models/User', () => {
    const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        name: 'Test User',
        email: 'test@example.com',
        role: 'sales',
        isActive: true,
        lastLogin: null,
        comparePassword: jest.fn(),
        save: jest.fn().mockResolvedValue(true),
        toJSON: function () {
            return {
                _id: this._id,
                name: this.name,
                email: this.email,
                role: this.role,
                isActive: this.isActive,
            };
        },
    };

    return {
        findOne: jest.fn(),
        create: jest.fn(),
        findById: jest.fn(),
    };
});

const User = require('../src/models/User');

// Helper to create mock response
const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

// Helper to create mock next
const mockNext = jest.fn();

describe('Auth Controller', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // ─── Register ─────────────────────────────────────────────────────────────
    describe('register()', () => {
        it('should return 409 if email already exists', async () => {
            User.findOne.mockResolvedValue({ email: 'test@example.com' });

            const req = { body: { name: 'Test', email: 'test@example.com', password: 'pass123' } };
            const res = mockResponse();

            await authController.register(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(409);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, message: 'Email already registered.' })
            );
        });

        it('should return 201 and token on successful registration', async () => {
            User.findOne.mockResolvedValue(null);
            User.create.mockResolvedValue({
                _id: '507f1f77bcf86cd799439011',
                name: 'John Doe',
                email: 'john@example.com',
                role: 'sales',
                isActive: true,
            });

            const req = { body: { name: 'John Doe', email: 'john@example.com', password: 'password123' } };
            const res = mockResponse();

            await authController.register(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: true, message: 'User registered successfully' })
            );
            expect(res.json.mock.calls[0][0]).toHaveProperty('token');
        });
    });

    // ─── Login ─────────────────────────────────────────────────────────────────
    describe('login()', () => {
        it('should return 401 if user not found', async () => {
            User.findOne.mockReturnValue({
                select: jest.fn().mockResolvedValue(null),
            });

            const req = { body: { email: 'notfound@example.com', password: 'pass' } };
            const res = mockResponse();

            await authController.login(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith(
                expect.objectContaining({ success: false, message: 'Invalid email or password.' })
            );
        });

        it('should return 401 if password is incorrect', async () => {
            const user = {
                email: 'test@example.com',
                isActive: true,
                comparePassword: jest.fn().mockResolvedValue(false),
                save: jest.fn().mockResolvedValue(true),
            };
            User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });

            const req = { body: { email: 'test@example.com', password: 'wrongpass' } };
            const res = mockResponse();

            await authController.login(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
        });

        it('should return 200 and token on successful login', async () => {
            const user = {
                _id: '507f1f77bcf86cd799439011',
                name: 'Test User',
                email: 'test@example.com',
                role: 'sales',
                isActive: true,
                comparePassword: jest.fn().mockResolvedValue(true),
                save: jest.fn().mockResolvedValue(true),
            };
            User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });

            const req = { body: { email: 'test@example.com', password: 'correctpass' } };
            const res = mockResponse();

            await authController.login(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(200);
            const jsonCall = res.json.mock.calls[0][0];
            expect(jsonCall.success).toBe(true);
            expect(jsonCall).toHaveProperty('token');
        });

        it('should return 401 for deactivated accounts', async () => {
            const user = {
                email: 'test@example.com',
                isActive: false,
                save: jest.fn(),
            };
            User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(user) });

            const req = { body: { email: 'test@example.com', password: 'pass' } };
            const res = mockResponse();

            await authController.login(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json.mock.calls[0][0].message).toContain('deactivated');
        });
    });
});
