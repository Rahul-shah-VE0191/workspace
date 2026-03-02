import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import { config } from './config';
import { connectDatabase } from './config/database';
import { errorHandler, notFound } from './utils/error.utils';

// Import routes
import authRoutes from './routes/auth.routes';
import publicRoutes from './routes/public.routes';
import usersRoutes from './routes/admin/users.routes';
import restaurantsRoutes from './routes/admin/restaurants.routes';
import menuRoutes from './routes/admin/menu.routes';
import discountsRoutes from './routes/admin/discounts.routes';
import ordersRoutes from './routes/admin/orders.routes';
import reportsRoutes from './routes/admin/reports.routes';

const app: Application = express();
const httpServer = createServer(app);

// Socket.IO setup
const io = new SocketIOServer(httpServer, {
    cors: {
        origin: config.clientUrl,
        credentials: true,
    },
});

// Middleware
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
        status: 'success',
        message: 'Server is running',
        timestamp: new Date().toISOString(),
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin/users', usersRoutes);
app.use('/api/admin/restaurants', restaurantsRoutes);
app.use('/api/admin/restaurants/:rid', menuRoutes);
app.use('/api/admin/restaurants/:rid/discounts', discountsRoutes);
app.use('/api/admin/restaurants/:rid/orders', ordersRoutes);
app.use('/api/admin/reports', reportsRoutes);

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });

    // Join restaurant room for real-time updates
    socket.on('join_restaurant', (restaurantId: string) => {
        socket.join(`restaurant_${restaurantId}`);
        console.log(`Socket ${socket.id} joined restaurant_${restaurantId}`);
    });

    // Join order room
    socket.on('join_order', (orderId: string) => {
        socket.join(`order_${orderId}`);
        console.log(`Socket ${socket.id} joined order_${orderId}`);
    });
});

// Export io instance for use in other modules
export { io };

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        // Connect to database
        await connectDatabase();

        // Start listening
        const port = config.port;
        httpServer.listen(port, () => {
            console.log(`🚀 Server running on port ${port}`);
            console.log(`📝 Environment: ${config.env}`);
            console.log(`🌐 Frontend URL: ${config.clientUrl}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();

export default app;
