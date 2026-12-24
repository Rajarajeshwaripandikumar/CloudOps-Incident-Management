import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import mongoose from 'mongoose';

const port = Number(process.env.PORT) || 5000;

let httpServer;
let shuttingDown = false;

async function startServer() {
  await connectDB();

  httpServer = await new Promise((resolve, reject) => {
    const server = app.listen(port);
    server.once('error', reject);
    server.once('listening', () => {
      console.info(`CloudOps API listening on port ${port}.`);
      resolve(server);
    });
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`Received ${signal}; shutting down CloudOps API.`);

  try {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await mongoose.disconnect();
    console.info('CloudOps API shutdown complete.');
  } catch (error) {
    console.error('CloudOps API shutdown failed.', { name: error.name, code: error.code });
    process.exitCode = 1;
  }
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

startServer().catch((error) => {
  console.error('CloudOps API startup failed.', { name: error.name, code: error.code });
  mongoose.disconnect().catch((disconnectError) => {
    console.error('MongoDB cleanup after startup failure failed.', {
      name: disconnectError.name,
      code: disconnectError.code,
    });
  });
  process.exitCode = 1;
});
