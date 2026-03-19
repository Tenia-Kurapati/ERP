/**
 * Unit Tests: Auth Middleware (protect & authorize)
 */
process.env.JWT_SECRET = 'test_jwt_secret_key';
process.env.NODE_ENV = 'test';

const jwt = require('jsonwebtoken');
const { protect, authorize } = require('../src/middleware/auth');

jest.mock('../src/models/User');
const User = require('../src/models/User');

const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};
const mockNext = jest.fn();

describe('Auth Middleware', () => {
    beforeEach(() => jest.clearAllMocks());

    describe('protect()', () => {
        it('should return 401 if no token is provided', async () => {
            const req = { headers: {} };
            const res = mockResponse();

            await protect(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json.mock.calls[0][0].message).toContain('No token provided');
        });

        it('should return 401 for invalid token', async () => {
            const req = { headers: { authorization: 'Bearer invalid.token.here' } };
            const res = mockResponse();

            await protect(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
        });

        it('should return 401 if user not found in DB', async () => {
            const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
            User.findById = jest.fn().mockReturnValue({ select: jest.fn().mockResolvedValue(null) });

            const req = { headers: { authorization: `Bearer ${token}` } };
            const res = mockResponse();

            await protect(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json.mock.calls[0][0].message).toContain('no longer exists');
        });

        it('should call next() and attach user to req for valid token', async () => {
            const mockUser = {
                _id: '507f1f77bcf86cd799439011',
                name: 'Admin User',
                role: 'admin',
                isActive: true,
            };
            const token = jwt.sign({ id: mockUser._id }, process.env.JWT_SECRET);
            User.findById = jest.fn().mockReturnValue({ select: jest.fn().mockResolvedValue(mockUser) });

            const req = { headers: { authorization: `Bearer ${token}` } };
            const res = mockResponse();

            await protect(req, res, mockNext);

            expect(mockNext).toHaveBeenCalledWith();
            expect(req.user).toEqual(mockUser);
        });

        it('should return 401 for deactivated user', async () => {
            const mockUser = {
                _id: '507f1f77bcf86cd799439011',
                isActive: false,
            };
            const token = jwt.sign({ id: mockUser._id }, process.env.JWT_SECRET);
            User.findById = jest.fn().mockReturnValue({ select: jest.fn().mockResolvedValue(mockUser) });

            const req = { headers: { authorization: `Bearer ${token}` } };
            const res = mockResponse();

            await protect(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json.mock.calls[0][0].message).toContain('deactivated');
        });
    });

    describe('authorize()', () => {
        it('should call next() for allowed role', () => {
            const req = { user: { role: 'admin' } };
            const res = mockResponse();
            const middleware = authorize('admin', 'sales');

            middleware(req, res, mockNext);

            expect(mockNext).toHaveBeenCalled();
        });

        it('should return 403 for unauthorized role', () => {
            const req = { user: { role: 'inventory' } };
            const res = mockResponse();
            const middleware = authorize('admin', 'sales');

            middleware(req, res, mockNext);

            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json.mock.calls[0][0].success).toBe(false);
        });
    });
});
