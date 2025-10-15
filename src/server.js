require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const bookingRoutes = require('./routes/bookingRoutes');
const eventRoutes = require('./routes/eventRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const pool = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({
      success: true,
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message
    });
  }
});

// API Routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Booking Reservation System API',
    version: '1.0.0',
    endpoints: {
      bookings: {
        reserve: 'POST /api/bookings/reserve',
        getBooking: 'GET /api/bookings/:id',
        getUserBookings: 'GET /api/bookings/user/:userId',
        getEventBookings: 'GET /api/bookings/event/:eventId',
        cancelBooking: 'DELETE /api/bookings/:id'
      },
      events: {
        getAllEvents: 'GET /api/events',
        getEvent: 'GET /api/events/:id',
        createEvent: 'POST /api/events'
      },
      health: 'GET /health'
    }
  });
});

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════╗
║    Booking Reservation System API                      ║
║                                                        ║
║    Server running on: http://localhost:${PORT}         ║
║    Environment: ${process.env.NODE_ENV || 'development'}                       ║
║                                                        ║
║    API Documentation: http://localhost:${PORT}/         ║
╚════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\nSIGINT signal received: closing HTTP server');
  await pool.end();
  process.exit(0);
});

module.exports = app;

