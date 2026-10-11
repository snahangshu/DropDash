import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './models/User';

dotenv.config();

const seedAdmin = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/dropshipping';
    console.log('Connecting to:', uri);
    await mongoose.connect(uri);

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@luxeregistry.com' });
    if (adminExists) {
      console.log('Admin user already exists!');
      process.exit();
    }

    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@luxeregistry.com',
      password: 'adminpassword123', // Will be hashed by pre-save hook in User model
      role: 'ADMIN'
    });

    console.log('Admin user seeded successfully!');
    console.log('Email: admin@luxeregistry.com');
    console.log('Password: adminpassword123');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

seedAdmin();
