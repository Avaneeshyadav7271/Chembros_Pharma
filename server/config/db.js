import mongoose from 'mongoose';
import { getEnvConfig } from './env.js';

const connectDB = async () => {
  const { mongodbUri, isProd } = getEnvConfig();
  mongoose.set('strictQuery', true);
  // Note: Input $ / . sanitization is enforced by sanitizeInputs middleware so internal
  // server-constructed Mongoose operators ($regex, $or, $ne, $in, $gt) are never stripped.

  const conn = await mongoose.connect(mongodbUri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 20,
    autoIndex: !isProd
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
