import mongoose from 'mongoose';
import { User } from '../models/User';

async function seed() {
  await mongoose.connect('mongodb://localhost:27017/crowdstream');

  await User.create({
    username: 'admin',
    email: 'super_admin@example.com',
    password: 'admin123',
    role: 'super_admin',
  });

  console.log('Admin created');
  process.exit(0);
}

seed();