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

// Trust proxy for Nginx
app.set('trust proxy', 1);

// Middleware
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'https://admin.digitalcrossmarketing.com',
      'https://api.digitalcrossmarketing.com',
      'https://digitalcrossmarketing.com',
      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:4000',
    ];

    // Allow all subdomains of demosaas.local and digitalcrossmarketing.com
    if (!origin ||
      allowedOrigins.includes(origin) ||
      /\.demosaas\.local$/.test(origin) ||
      /\.digitalcrossmarketing\.com$/.test(origin) ||
      /^http:\/\/192\.168\.64\.3(:\d+)?$/.test(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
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
