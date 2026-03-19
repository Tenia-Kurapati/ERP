const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const testLogin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ERP');
        const email = 'admin@erp.com';
        const password = 'password123';
        
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            console.log('❌ User not found');
            process.exit(1);
        }
        
        console.log('User found:', user.email);
        console.log('Stored hash:', user.password);
        
        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Password match:', isMatch);
        
        const methodMatch = await user.comparePassword(password);
        console.log('Method match:', methodMatch);
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

testLogin();
