# API Usage Examples

This document provides detailed examples of how to use the Booking Reservation System API.

## Table of Contents

1. [Reserve a Booking](#1-reserve-a-booking)
2. [Attempt Duplicate Booking](#2-attempt-duplicate-booking)
3. [Get All Events](#3-get-all-events)
4. [Get User's Bookings](#4-get-users-bookings)
5. [Get Event Bookings](#5-get-event-bookings)
6. [Cancel a Booking](#6-cancel-a-booking)
7. [Create New Event](#7-create-new-event)

---

## 1. Reserve a Booking

**Request:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user123"
  }'
```

**Success Response (201):**
```json
{
  "success": true,
  "booking": {
    "id": 1,
    "event_id": 1,
    "user_id": "user123",
    "created_at": "2024-01-15T10:30:00.000Z",
    "event_name": "Tech Conference 2024"
  },
  "message": "Booking reserved successfully"
}
```

---

## 2. Attempt Duplicate Booking

**Request:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user123"
  }'
```

**Error Response (409):**
```json
{
  "success": false,
  "error": "User has already booked this event"
}
```

---

## 3. Get All Events

**Request:**
```bash
curl http://localhost:3000/api/events
```

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "events": [
    {
      "id": 1,
      "name": "Tech Conference 2024",
      "total_seats": 100,
      "created_at": "2024-01-15T10:00:00.000Z",
      "booked_seats": "25",
      "available_seats": "75"
    },
    {
      "id": 2,
      "name": "Music Festival",
      "total_seats": 500,
      "created_at": "2024-01-15T10:00:00.000Z",
      "booked_seats": "0",
      "available_seats": "500"
    }
  ]
}
```

---

## 4. Get User's Bookings

**Request:**
```bash
curl http://localhost:3000/api/bookings/user/user123
```

**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "bookings": [
    {
      "id": 1,
      "event_id": 1,
      "user_id": "user123",
      "created_at": "2024-01-15T10:30:00.000Z",
      "event_name": "Tech Conference 2024",
      "total_seats": 100
    },
    {
      "id": 2,
      "event_id": 3,
      "user_id": "user123",
      "created_at": "2024-01-15T11:00:00.000Z",
      "event_name": "Art Exhibition",
      "total_seats": 50
    }
  ]
}
```

---

## 5. Get Event Bookings

**Request:**
```bash
curl http://localhost:3000/api/bookings/event/1
```

**Response (200):**
```json
{
  "success": true,
  "event": {
    "id": 1,
    "name": "Tech Conference 2024",
    "total_seats": 100,
    "created_at": "2024-01-15T10:00:00.000Z"
  },
  "bookings": [
    {
      "id": 1,
      "user_id": "user123",
      "created_at": "2024-01-15T10:30:00.000Z"
    },
    {
      "id": 5,
      "user_id": "user456",
      "created_at": "2024-01-15T10:35:00.000Z"
    }
  ],
  "total_bookings": 2,
  "available_seats": 98
}
```

---

## 6. Cancel a Booking

**Request:**
```bash
curl -X DELETE http://localhost:3000/api/bookings/1 \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123"
  }'
```

**Response (200):**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "booking": {
    "id": 1,
    "event_id": 1,
    "user_id": "user123"
  }
}
```

---

## 7. Create New Event

**Request:**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Workshop on Node.js",
    "total_seats": 30
  }'
```

**Response (201):**
```json
{
  "success": true,
  "message": "Event created successfully",
  "event": {
    "id": 6,
    "name": "Workshop on Node.js",
    "total_seats": 30,
    "created_at": "2024-01-15T12:00:00.000Z"
  }
}
```

---

## Error Scenarios

### 1. Invalid Event ID

**Request:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 999,
    "user_id": "user123"
  }'
```

**Response (404):**
```json
{
  "success": false,
  "error": "Event not found"
}
```

### 2. Missing Required Fields

**Request:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1
  }'
```

**Response (400):**
```json
{
  "success": false,
  "errors": [
    "user_id is required"
  ]
}
```

### 3. Invalid Data Types

**Request:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": "not_a_number",
    "user_id": "user123"
  }'
```

**Response (400):**
```json
{
  "success": false,
  "errors": [
    "event_id must be a positive integer"
  ]
}
```

### 4. No Seats Available

**Request:**
```bash
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{
    "event_id": 1,
    "user_id": "user789"
  }'
```

**Response (409):**
```json
{
  "success": false,
  "error": "No seats available for this event"
}
```

---

## Testing Workflow

### Complete Booking Flow

```bash
# 1. Check available events
curl http://localhost:3000/api/events

# 2. Reserve a booking for user123
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{"event_id": 1, "user_id": "user123"}'

# 3. Try to book again (should fail)
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{"event_id": 1, "user_id": "user123"}'

# 4. Check user's bookings
curl http://localhost:3000/api/bookings/user/user123

# 5. Check event bookings
curl http://localhost:3000/api/bookings/event/1

# 6. Cancel the booking
curl -X DELETE http://localhost:3000/api/bookings/1 \
  -H "Content-Type: application/json" \
  -d '{"user_id": "user123"}'

# 7. Verify cancellation
curl http://localhost:3000/api/bookings/user/user123
```

---

## Postman Collection

You can import these examples into Postman by creating a new collection with the following structure:

1. **Bookings**
   - Reserve Booking (POST)
   - Get Booking (GET)
   - Get User Bookings (GET)
   - Get Event Bookings (GET)
   - Cancel Booking (DELETE)

2. **Events**
   - Get All Events (GET)
   - Get Event (GET)
   - Create Event (POST)

3. **Health**
   - Health Check (GET)

Base URL: `http://localhost:3000`

