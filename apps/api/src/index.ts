import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { env } from '@demo-saas/config';
import { initDatabases } from '@demo-saas/database';
import routes from './routes';

const app = express();
const PORT = env.PORT || 4000;

console.log('[DEBUG] DATABASE_URL:', process.env.DATABASE_URL ? 'FOUND' : 'MISSING');
if (process.env.DATABASE_URL) {
    console.log('[DEBUG] DATABASE_URL starts with:', process.env.DATABASE_URL.substring(0, 20));
}

// Middleware
// 1. CORS - MUST BE FIRST
app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (origin.includes('digitalcrossmarketing.com') || origin.includes('localhost') || origin.includes('127.0.0.1')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin']
}));

// 2. HELMET & SECURITY
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// 3. BODY PARSERS & COMPRESSION
app.use(compression());
app.use(express.json());
app.use(morgan('dev'));

// 4. PATH LOGGER (DEBUG)
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`[DEBUG] ${req.method} ${req.url}`);
        next();
    });
}

// 5. ROUTES
app.use('/api/v1', routes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Demo SaaS API v2 - Clean Start' });
});

// 6. 404 HANDLER (JSON)
app.use((req, res) => {
    console.log(`[404] Not Found: ${req.method} ${req.url}`);
    res.status(404).json({
        status: 'error',
        message: `Route ${req.method} ${req.url} not found on this server.`
    });
});

// 7. GLOBAL ERROR HANDLER
app.use((err: any, req: any, res: any, next: any) => {
    console.error('[ERROR]', err);
    res.status(err.status || 500).json({
        status: 'error',
        message: err.message || 'Internal Server Error'
    });
});

async function startServer() {
    try {
        // Database bağlantılarını başlat
        await initDatabases();
        console.log('🚀 Databases connected successfully');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`✅ Server is running on http://0.0.0.0:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
