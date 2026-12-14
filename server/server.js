import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApiApp } from './app.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    const app = createApiApp();

    // 404 handler and central error middleware must be registered after routes
    app.use(notFound);
    app.use(errorHandler);

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`QueueLite Express server running on http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start QueueLite server:', error.message);
    process.exit(1);
  }
}

startServer();
