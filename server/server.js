import 'dotenv/config';
import { validateEnv } from './config/env.js';
import connectDB from './config/db.js';
import { createApp } from './app.js';

let server = null;

const startServer = async () => {
  try {
    const env = validateEnv();
    await connectDB();
    const app = createApp();
    server = app.listen(env.port, () => {
      console.log(`Chembros Pharma API server running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server:', err?.message || 'Startup error');
    process.exit(1);
  }
};

const shutdown = (signal) => {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled promise rejection:', err?.message || err);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err?.message || err);
  process.exit(1);
});

startServer();
