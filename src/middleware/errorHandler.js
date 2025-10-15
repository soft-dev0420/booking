/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Handle specific error types
  if (err.message === 'Event not found') {
    return res.status(404).json({
      success: false,
      error: 'Event not found'
    });
  }

  if (err.message === 'User has already booked this event') {
    return res.status(409).json({
      success: false,
      error: 'User has already booked this event'
    });
  }

  if (err.message === 'No seats available for this event') {
    return res.status(409).json({
      success: false,
      error: 'No seats available for this event'
    });
  }

  if (err.message === 'Booking not found or unauthorized') {
    return res.status(404).json({
      success: false,
      error: 'Booking not found or unauthorized'
    });
  }

  // Database errors
  if (err.code === '23505') { // Unique violation
    return res.status(409).json({
      success: false,
      error: 'User has already booked this event'
    });
  }

  if (err.code === '23503') { // Foreign key violation
    return res.status(404).json({
      success: false,
      error: 'Event not found'
    });
  }

  // Default error response
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { details: err.message })
  });
};

/**
 * 404 handler for undefined routes
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
};

