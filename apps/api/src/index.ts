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
    'http://192.168.64.3:3000',
    'http://192.168.64.3:3001',
    'http://192.168.64.3:3002',
    'http://192.168.64.3:3003',
    'http://192.168.64.3:3004',
    'http://192.168.64.3:3005',
    'http://demosaas.local',
    'http://admin.demosaas.local',
    'http://api.demosaas.local',
    'https://demosaas.local',
    'https://admin.demosaas.local',
    'https://api.demosaas.local',
    'https://marketplace.demosaas.local',
    'http://marketplace.demosaas.local',
    /^https?:\/\/.*\.demosaas\.local$/, // Allow all subdomains of demosaas.local with http or https
    'https://admin.digitalcrossmarketing.com',
    'https://api.digitalcrossmarketing.com',
    'https://digitalcrossmarketing.com',
    /^https?:\/\/.*\.digitalcrossmarketing\.com$/, // Allow all subdomains of digitalcrossmarketing.com
    'http://192.168.64.3',
    'https://192.168.64.3',
    /^https?:\/\/192\.168\.64\.3(:\d+)?$/, // Allow any port on VM IP
    env.APP_URL,
    'http://localhost:3000', // Keep as backup but prioritize IP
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
