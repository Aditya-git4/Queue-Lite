import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './server/config/db.js';
import { mountApiRoutes } from './server/app.js';
import { notFound, errorHandler } from './server/middleware/errorMiddleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startUnifiedServer() {
  await connectDB();

  const app = express();

  // Mount the QueueLite Express REST API (/api/health, /api/auth, /api/tickets, /api/queue)
  mountApiRoutes(app);

  // Any unmatched /api/* route returns a structured JSON 404
  app.use('/api', notFound);

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use(errorHandler);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QueueLite full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startUnifiedServer().catch((error) => {
  console.error('Failed to start QueueLite server:', error);
  process.exit(1);
});
