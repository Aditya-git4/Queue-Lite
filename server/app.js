import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import { getDatabaseMode } from './config/db.js';

function getAllowedOrigins() {
  const origins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ];

  if (process.env.CLIENT_URL) {
    origins.push(process.env.CLIENT_URL.trim());
  }
  if (process.env.APP_URL) {
    origins.push(process.env.APP_URL.trim());
  }

  return origins;
}

/**
 * Mounts QueueLite middleware and REST API endpoints onto an Express application.
 */
export function mountApiRoutes(app) {
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin requests, curl/Postman (no origin header), and configured origins
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS origin not allowed'));
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));

  // Unit 3 & Unit 4 demonstration endpoint using Express req/res and consumed via native Fetch API
  app.get('/api/health', (req, res) => {
    const isDatabaseConnected = mongoose.connection.readyState === 1;
    res.status(isDatabaseConnected ? 200 : 503).json({
      status: isDatabaseConnected ? 'ok' : 'error',
      service: 'QueueLite API',
      queue: 'College Help Desk',
      database: isDatabaseConnected ? 'connected' : 'disconnected',
      databaseMode: getDatabaseMode(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/tickets', ticketRoutes);
  app.use('/api/queue', queueRoutes);
}

export function createApiApp() {
  const app = express();
  mountApiRoutes(app);
  return app;
}
