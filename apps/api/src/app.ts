import express, { Application } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import middleware
import { errorHandler } from './lib/errors';
import { logger } from './middleware/logger';
import { generalLimiter } from './middleware/rateLimiter';

// Import routes
import authRoutes from './routes/auth.routes';
import eventRoutes from './routes/event.routes';
import purchaseRoutes from './routes/purchase.routes';
import paymentRoutes from './routes/payment.routes';
import ticketRoutes from './routes/ticket.routes';
import scannerRoutes from './routes/scanner.routes';
import resaleRoutes from './routes/resale.routes';
import ledgerRoutes from './routes/ledger.routes';

const app: Application = express();

// Middleware
app.use(cors({
    origin: [
        process.env.WEB_URL || 'http://localhost:3000',
        process.env.SCANNER_URL || 'http://localhost:3001'
    ],
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(logger);

// Only apply rate limiting in production or if explicitly enabled
if (process.env.NODE_ENV === 'production' || process.env.ENABLE_RATE_LIMIT === 'true') {
    app.use(generalLimiter);
    console.log('✓ Rate limiting enabled');
} else {
    console.log('⚠ Rate limiting disabled (development mode)');
}

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'ok',
        message: 'API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development',
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/purchase', purchaseRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/scanner', scannerRoutes);
app.use('/api/resale', resaleRoutes);
app.use('/api/ledger', ledgerRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
        path: req.path,
    });
});

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
