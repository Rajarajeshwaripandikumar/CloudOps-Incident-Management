import mongoose from 'mongoose';

let connectionPromise;

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    const error = new Error('MONGODB_URI is required to connect to MongoDB.');
    console.error('MongoDB connection failed.', {
      name: error.name,
      code: 'MONGODB_URI_MISSING',
    });
    throw error;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS) || 10_000,
    })
      .then(() => {
        console.info('MongoDB connection established.');
        return mongoose.connection;
      })
      .catch((error) => {
        console.error('MongoDB connection failed.', {
          name: error.name,
          code: error.code,
        });
        throw error;
      })
      .finally(() => {
        connectionPromise = undefined;
      });
  }

  return connectionPromise;
}
