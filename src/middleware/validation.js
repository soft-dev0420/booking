/**
 * Validate booking reservation request
 */
const validateReservation = (req, res, next) => {
  const { event_id, user_id } = req.body;

  const errors = [];

  // Validate event_id
  if (!event_id) {
    errors.push('event_id is required');
  } else if (!Number.isInteger(event_id) || event_id <= 0) {
    errors.push('event_id must be a positive integer');
  }

  // Validate user_id
  if (!user_id) {
    errors.push('user_id is required');
  } else if (typeof user_id !== 'string' || user_id.trim().length === 0) {
    errors.push('user_id must be a non-empty string');
  } else if (user_id.length > 255) {
    errors.push('user_id must not exceed 255 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  next();
};

/**
 * Validate booking ID parameter
 */
const validateBookingId = (req, res, next) => {
  const bookingId = parseInt(req.params.id);

  if (isNaN(bookingId) || bookingId <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Invalid booking ID'
    });
  }

  req.bookingId = bookingId;
  next();
};

/**
 * Validate event ID parameter
 */
const validateEventId = (req, res, next) => {
  const eventId = parseInt(req.params.eventId);

  if (isNaN(eventId) || eventId <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Invalid event ID'
    });
  }

  req.eventId = eventId;
  next();
};

module.exports = {
  validateReservation,
  validateBookingId,
  validateEventId
};

