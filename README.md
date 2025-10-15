# Booking Reservation System

A robust event booking/reservation system built with Node.js, Express, and PostgreSQL. This system prevents double-booking and handles race conditions effectively.

## Features

- ✅ Book events with automatic duplicate prevention
- ✅ Race condition protection using database transactions
- ✅ RESTful API with comprehensive endpoints
- ✅ Input validation and error handling
- ✅ Seat availability tracking
- ✅ CORS and security headers (Helmet)
- ✅ Database constraints for data integrity
- ✅ Graceful shutdown handling

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL
- **Security**: Helmet, CORS
- **Environment**: dotenv

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
cd booking
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=booking_db
DB_USER=postgres
DB_PASSWORD=your_password_here
```

**Important**: Replace `your_password_here` with your actual PostgreSQL password.

### 4. Initialize the database

```bash
npm run db:init
```

This command will:
- Create the database if it doesn't exist
- Create the `events` and `bookings` tables
- Set up necessary indexes and constraints

### 5. Seed the database (optional)

```bash
npm run db:seed
```

This will populate the database with sample events.

### 6. Start the server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check

```http
GET /health
```

Check the API and database connection status.

### Root

```http
GET /
```

Get API documentation and available endpoints.

---

### Bookings

#### Reserve a Booking (Main Requirement)

```http
POST /api/bookings/reserve
Content-Type: application/json

{
  "event_id": 1,
  "user_id": "user123"
}
```

**Response (201 Created):**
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

**Error Responses:**

- **409 Conflict** - User already booked:
```json
{
  "success": false,
  "error": "User has already booked this event"
}
```

- **409 Conflict** - No seats available:
```json
{
  "success": false,
  "error": "No seats available for this event"
}
```

- **404 Not Found** - Event doesn't exist:
```json
{
  "success": false,
  "error": "Event not found"
}
```

- **400 Bad Request** - Invalid input:
```json
{
  "success": false,
  "errors": [
    "event_id is required",
    "user_id must be a non-empty string"
  ]
}
```

#### Get Booking by ID

```http
GET /api/bookings/:id
```

#### Get User's Bookings

```http
GET /api/bookings/user/:userId
```

#### Get Event's Bookings

```http
GET /api/bookings/event/:eventId
```

#### Cancel Booking

```http
DELETE /api/bookings/:id
Content-Type: application/json

{
  "user_id": "user123"
}
```

---

### Events

#### Get All Events

```http
GET /api/events
```

**Response:**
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
    }
  ]
}
```

#### Get Event by ID

```http
GET /api/events/:id
```

#### Create Event

```http
POST /api/events
Content-Type: application/json

{
  "name": "New Event",
  "total_seats": 150
}
```

## Database Schema

### Events Table

```sql
CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  total_seats INT NOT NULL CHECK (total_seats > 0),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Bookings Table

```sql
CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  UNIQUE(event_id, user_id)
);
```

**Key Features:**
- `UNIQUE(event_id, user_id)`: Prevents duplicate bookings at database level
- Foreign key constraint: Ensures referential integrity
- Indexes on `event_id` and `user_id` for query performance

## Race Condition Handling

The system handles concurrent booking requests using:

1. **Database Transactions**: All booking operations are wrapped in transactions
2. **Row-level Locking**: `SELECT ... FOR UPDATE` locks the event row during booking
3. **Unique Constraint**: Database-level constraint prevents duplicates
4. **Atomic Operations**: All checks and inserts happen in a single transaction

This ensures that even under high concurrency:
- No user can book the same event twice
- No event can be overbooked beyond its capacity
- All operations are atomic and consistent

## Testing the API

### Using cURL

```bash
# Reserve a booking
curl -X POST http://localhost:3000/api/bookings/reserve \
  -H "Content-Type: application/json" \
  -d '{"event_id": 1, "user_id": "user123"}'

# Get all events
curl http://localhost:3000/api/events

# Get user bookings
curl http://localhost:3000/api/bookings/user/user123
```

### Using Postman or Thunder Client

1. Import the endpoints from the documentation
2. Set `Content-Type: application/json` header
3. Test the POST `/api/bookings/reserve` endpoint with sample data

## Project Structure

```
booking/
├── src/
│   ├── config/
│   │   └── database.js          # Database connection pool
│   ├── database/
│   │   ├── init.js              # Database initialization
│   │   └── seed.js              # Seed sample data
│   ├── middleware/
│   │   ├── errorHandler.js      # Global error handling
│   │   └── validation.js        # Input validation
│   ├── routes/
│   │   ├── bookingRoutes.js     # Booking endpoints
│   │   └── eventRoutes.js       # Event endpoints
│   ├── services/
│   │   └── bookingService.js    # Business logic
│   └── server.js                # Express app & server
├── .env                         # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## Error Handling

The system provides comprehensive error handling:

- **Validation Errors** (400): Invalid input data
- **Not Found** (404): Resource doesn't exist
- **Conflict** (409): Duplicate booking or no seats available
- **Server Errors** (500): Internal server issues

All errors return a consistent JSON format:
```json
{
  "success": false,
  "error": "Error message"
}
```

## Security Features

- **Helmet**: Sets secure HTTP headers
- **CORS**: Configurable cross-origin resource sharing
- **Input Validation**: Comprehensive validation on all inputs
- **SQL Injection Protection**: Parameterized queries
- **Database Constraints**: Data integrity at database level

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon for auto-reloading on file changes.

### Database Management

```bash
# Reinitialize database (drops existing data)
npm run db:init

# Seed with sample data
npm run db:seed
```

## Production Deployment

1. Set `NODE_ENV=production` in your environment
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start src/server.js --name booking-api
   ```
3. Set up PostgreSQL with proper security
4. Use environment variables for sensitive data
5. Set up SSL/TLS for HTTPS
6. Configure proper CORS origins

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running: `pg_isready`
- Check connection credentials in `.env`
- Ensure database exists: `psql -l`

### Port Already in Use

Change the `PORT` in `.env` file or:
```bash
PORT=4000 npm start
```

### Permission Errors

Ensure your PostgreSQL user has proper permissions:
```sql
GRANT ALL PRIVILEGES ON DATABASE booking_db TO your_user;
```

## License

MIT

## Author

George Phillips

---

**Note**: This is a production-ready implementation with proper error handling, validation, and race condition protection. The system uses PostgreSQL transactions and constraints to ensure data consistency under concurrent access.

