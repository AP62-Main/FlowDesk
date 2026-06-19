/**
 * db.js
 * Mongoose connection with exponential backoff retry logic.
 */

const mongoose = require('mongoose');

const MAX_RETRIES = 5;
const RETRY_INTERVAL_MS = 5000;

let retryCount = 0;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    retryCount = 0; // Reset retry counter on successful connection
  } catch (error) {
    retryCount++;
    console.error(`❌ MongoDB Connection Error (attempt ${retryCount}/${MAX_RETRIES}):`, error.message);

    if (retryCount < MAX_RETRIES) {
      const delay = RETRY_INTERVAL_MS * Math.pow(2, retryCount - 1); // Exponential backoff
      console.log(`🔄 Retrying connection in ${delay / 1000}s...`);
      setTimeout(connectDB, delay);
    } else {
      console.error('💥 Max MongoDB connection retries reached. Exiting process.');
      process.exit(1);
    }
  }
};

// Handle connection events
mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed through app termination');
  process.exit(0);
});

module.exports = connectDB;
