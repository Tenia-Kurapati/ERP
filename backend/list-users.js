const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

const listUsers = async () => {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ERP');
    const users = await User.find({});
    console.log('Users count:', users.length);
    users.forEach(u => console.log(`- ${u.name} (${u.email}) [${u.role}]` ));
    process.exit(0);
};

listUsers();
