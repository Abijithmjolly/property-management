const mongoose = require('mongoose');
require('dotenv').config();

async function checkDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');

    // Check if users collection exists and count users
    const User = require('./models/User');
    const userCount = await User.countDocuments();
    console.log(`Number of users in database: ${userCount}`);

    if (userCount === 0) {
      console.log('No users found. You may need to register a user first.');
    } else {
      const users = await User.find({}).select('email name role');
      console.log('Existing users:');
      users.forEach(user => {
        console.log(`- ${user.name} (${user.email}) - ${user.role}`);
      });
    }

    await mongoose.connection.close();
    console.log('Database check completed');
  } catch (error) {
    console.error('Database connection error:', error.message);
  }
}

checkDatabase();
