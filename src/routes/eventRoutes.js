const express = require('express');
const router = express.Router();
const pool = require('../config/database');

/**
 * GET /api/events
 * Get all events
 */
router.get('/', async (req, res, next) => {
  try {
    const query = `
      SELECT 
        e.id,
        e.name,
        e.total_seats,
        e.created_at,
        COUNT(b.id) as booked_seats,
        (e.total_seats - COUNT(b.id)) as available_seats
      FROM events e
      LEFT JOIN bookings b ON e.id = b.event_id
      GROUP BY e.id, e.name, e.total_seats, e.created_at
      ORDER BY e.id
    `;
    
    const result = await pool.query(query);
    
    res.json({
      success: true,
      count: result.rows.length,
      events: result.rows
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/events/:id
 * Get event details by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const eventId = parseInt(req.params.id);
    
    if (isNaN(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid event ID'
      });
    }
    
    const query = `
      SELECT 
        e.id,
        e.name,
        e.total_seats,
        e.created_at,
        COUNT(b.id) as booked_seats,
        (e.total_seats - COUNT(b.id)) as available_seats
      FROM events e
      LEFT JOIN bookings b ON e.id = b.event_id
      WHERE e.id = $1
      GROUP BY e.id, e.name, e.total_seats, e.created_at
    `;
    
    const result = await pool.query(query, [eventId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Event not found'
      });
    }
    
    res.json({
      success: true,
      event: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/events
 * Create a new event
 */
router.post('/', async (req, res, next) => {
  try {
    const { name, total_seats } = req.body;
    
    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Event name is required and must be a non-empty string'
      });
    }
    
    if (!total_seats || !Number.isInteger(total_seats) || total_seats <= 0) {
      return res.status(400).json({
        success: false,
        error: 'total_seats must be a positive integer'
      });
    }
    
    const query = `
      INSERT INTO events (name, total_seats)
      VALUES ($1, $2)
      RETURNING id, name, total_seats, created_at
    `;
    
    const result = await pool.query(query, [name.trim(), total_seats]);
    
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

