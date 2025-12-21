import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from '@demo-saas/config';
import { initDatabases } from '@demo-saas/database';
import { errorHandler } from './middleware/errorHandler';
import { setupRoutes } from './routes';
import { logger } from './utils/logger';
import { initializeQueues } from './queues';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'http://demosaas.local',
    'http://admin.demosaas.local',
    'http://api.demosaas.local',
    'http://my-portfolio.demosaas.local',
    'http://my-blog.demosaas.local',
    'http://my-store.demosaas.local',
    'http://my-landing.demosaas.local',
    'https://admin.digitalcrossmarketing.com',
    'https://api.digitalcrossmarketing.com',
    env.APP_URL,
  ].filter(Boolean),
  credentials: true,
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(env.COOKIE_SECRET));
app.use(morgan('dev'));

// Setup routes
setupRoutes(app);

// Error handler
app.use(errorHandler);

// Start server
const PORT = env.PORT || 4000;

async function startServer() {
  try {
    // Initialize databases
    await initDatabases();

    // Initialize job queues
    await initializeQueues();

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
