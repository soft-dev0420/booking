const express = require('express');
const router = express.Router();
const bookingService = require('../services/bookingService');
const { validateReservation, validateBookingId, validateEventId } = require('../middleware/validation');

/**
 * POST /api/bookings/reserve
 * Reserve a booking for an event
 */
router.post('/reserve', validateReservation, async (req, res, next) => {
  try {
    const { event_id, user_id } = req.body;
    const result = await bookingService.reserveBooking(event_id, user_id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/:id
 * Get booking details by ID
 */
router.get('/:id', validateBookingId, async (req, res, next) => {
  try {
    const booking = await bookingService.getBooking(req.bookingId);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }
    
    res.json({
      success: true,
      booking
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/user/:userId
 * Get all bookings for a user
 */
router.get('/user/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    const bookings = await bookingService.getUserBookings(userId);
    
    res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/event/:eventId
 * Get all bookings for an event
 */
router.get('/event/:eventId', validateEventId, async (req, res, next) => {
  try {
    const result = await bookingService.getEventBookings(req.eventId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/bookings/:id
 * Cancel a booking
 */
router.delete('/:id', validateBookingId, async (req, res, next) => {
  try {
    const { user_id } = req.body;
    
    if (!user_id) {
      return res.status(400).json({
        success: false,
        error: 'user_id is required'
      });
    }
    
    const result = await bookingService.cancelBooking(req.bookingId, user_id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

