const User = require('../models/User');

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination & search (Admin only)
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = '',
            sort = 'createdAt',
            order = 'desc',
        } = req.query;

        const query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { role: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

        const [users, total] = await Promise.all([
            User.find(query).sort(sortObj).skip(skip).limit(parseInt(limit)),
            User.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            data: users,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   GET /api/users/:id
 * @desc    Get single user by ID (Admin only)
 * @access  Private/Admin
 */
const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   PUT /api/users/:id
 * @desc    Update user role or status (Admin only)
 * @access  Private/Admin
 */
const updateUser = async (req, res, next) => {
    try {
        const { name, role, isActive } = req.body;
        const user = await User.findByIdAndUpdate(
            req.params.id,
            { name, role, isActive },
            { new: true, runValidators: true }
        );
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, message: 'User updated', data: user });
    } catch (err) {
        next(err);
    }
};

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete a user (Admin only)
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
    try {
        if (req.params.id === req.user.id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot delete yourself.' });
        }
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch (err) {
        next(err);
    }
};

module.exports = { getUsers, getUserById, updateUser, deleteUser };
