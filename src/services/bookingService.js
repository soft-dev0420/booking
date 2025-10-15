const pool = require('../config/database');

class BookingService {
  /**
   * Reserve a seat for an event
   * @param {number} eventId - The event ID
   * @param {string} userId - The user ID
   * @returns {Promise<Object>} The booking object
   */
  async reserveBooking(eventId, userId) {
    const client = await pool.connect();
    
    try {
      // Start transaction
      await client.query('BEGIN');

      // Check if event exists
      const eventQuery = 'SELECT id, name, total_seats FROM events WHERE id = $1 FOR UPDATE';
      const eventResult = await client.query(eventQuery, [eventId]);

      if (eventResult.rows.length === 0) {
        throw new Error('Event not found');
      }

      const event = eventResult.rows[0];

      // Check if user already has a booking for this event
      const existingBookingQuery = `
        SELECT id FROM bookings 
        WHERE event_id = $1 AND user_id = $2
      `;
      const existingBooking = await client.query(existingBookingQuery, [eventId, userId]);

      if (existingBooking.rows.length > 0) {
        throw new Error('User has already booked this event');
      }

      // Check available seats
      const seatsQuery = `
        SELECT COUNT(*) as booked_seats 
        FROM bookings 
        WHERE event_id = $1
      `;
      const seatsResult = await client.query(seatsQuery, [eventId]);
      const bookedSeats = parseInt(seatsResult.rows[0].booked_seats);

      if (bookedSeats >= event.total_seats) {
        throw new Error('No seats available for this event');
      }

      // Create booking
      const insertQuery = `
        INSERT INTO bookings (event_id, user_id, created_at) 
        VALUES ($1, $2, CURRENT_TIMESTAMP) 
        RETURNING id, event_id, user_id, created_at
      `;
      const bookingResult = await client.query(insertQuery, [eventId, userId]);

      // Commit transaction
      await client.query('COMMIT');

      const booking = bookingResult.rows[0];
      
      return {
        success: true,
        booking: {
          id: booking.id,
          event_id: booking.event_id,
          user_id: booking.user_id,
          created_at: booking.created_at,
          event_name: event.name
        },
        message: 'Booking reserved successfully'
      };

    } catch (error) {
      // Rollback transaction on error
      await client.query('ROLLBACK');
      throw error;
    } finally {
      // Release the client back to the pool
      client.release();
    }
  }

  /**
   * Get booking details by ID
   * @param {number} bookingId - The booking ID
   * @returns {Promise<Object>} The booking details
   */
  async getBooking(bookingId) {
    const query = `
      SELECT b.id, b.event_id, b.user_id, b.created_at, e.name as event_name, e.total_seats
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.id = $1
    `;
    const result = await pool.query(query, [bookingId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  /**
   * Get all bookings for a user
   * @param {string} userId - The user ID
   * @returns {Promise<Array>} Array of bookings
   */
  async getUserBookings(userId) {
    const query = `
      SELECT b.id, b.event_id, b.user_id, b.created_at, e.name as event_name, e.total_seats
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `;
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  /**
   * Get all bookings for an event
   * @param {number} eventId - The event ID
   * @returns {Promise<Object>} Event details with bookings
   */
  async getEventBookings(eventId) {
    const eventQuery = 'SELECT * FROM events WHERE id = $1';
    const eventResult = await pool.query(eventQuery, [eventId]);
    
    if (eventResult.rows.length === 0) {
      return null;
    }

    const bookingsQuery = `
      SELECT id, user_id, created_at 
      FROM bookings 
      WHERE event_id = $1 
      ORDER BY created_at ASC
    `;
    const bookingsResult = await pool.query(bookingsQuery, [eventId]);

    const event = eventResult.rows[0];
    const bookings = bookingsResult.rows;

    return {
      event,
      bookings,
      total_bookings: bookings.length,
      available_seats: event.total_seats - bookings.length
    };
  }

  /**
   * Cancel a booking
   * @param {number} bookingId - The booking ID
   * @param {string} userId - The user ID (for verification)
   * @returns {Promise<Object>} Cancellation result
   */
  async cancelBooking(bookingId, userId) {
    const query = `
      DELETE FROM bookings 
      WHERE id = $1 AND user_id = $2 
      RETURNING id, event_id, user_id
    `;
    const result = await pool.query(query, [bookingId, userId]);
    
    if (result.rows.length === 0) {
      throw new Error('Booking not found or unauthorized');
    }
    
    return {
      success: true,
      message: 'Booking cancelled successfully',
      booking: result.rows[0]
    };
  }
}

module.exports = new BookingService();

