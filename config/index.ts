import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET: string = process.env.JWT_SECRET || '';
const BASE_URL: string = process.env.BASE_URL || '';
const PORT: number = Number(process.env.BASE_PORT) || 3000;
const MONGODB_URI: string = process.env.MONGODB_URI || '';

if (!JWT_SECRET) {
  console.error('FATAL ERROR: JWT_SECRET is not defined.');
  process.exit(1);
}

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected successfully to MongoDB');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

export { JWT_SECRET, BASE_URL, PORT, MONGODB_URI };
