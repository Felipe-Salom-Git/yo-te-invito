// Example API entry point with shared types
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createEventSchema } from '@repo/shared';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        message: 'API is running',
        timestamp: new Date().toISOString(),
    });
});

// Example endpoint using shared schema
app.post('/api/events', (req, res) => {
    try {
        // Validate with Zod schema from @repo/shared
        const validatedData = createEventSchema.parse(req.body);

        res.json({
            success: true,
            message: 'Event validated successfully',
            data: validatedData,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error: 'Validation failed',
            details: error,
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 API server running on http://localhost:${PORT}`);
    console.log(`✅ Shared types from @repo/shared imported successfully`);
});
