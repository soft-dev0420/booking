require('dotenv').config();
const pool = require('../config/database');

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Insert sample events
    const events = [
      { name: 'Tech Conference 2024', total_seats: 100 },
      { name: 'Music Festival', total_seats: 500 },
      { name: 'Art Exhibition', total_seats: 50 },
      { name: 'Business Summit', total_seats: 200 },
      { name: 'Sports Tournament', total_seats: 1000 },
    ];

    for (const event of events) {
      await pool.query(
        'INSERT INTO events (name, total_seats) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [event.name, event.total_seats]
      );
    }

    console.log('Sample events inserted successfully!');

    // Get the inserted events
    const result = await pool.query('SELECT * FROM events ORDER BY id');
    console.log('\nAvailable Events:');
    result.rows.forEach(event => {
      console.log(`  ID: ${event.id}, Name: ${event.name}, Seats: ${event.total_seats}`);
    });

    await pool.end();
    console.log('\nDatabase seeding completed!');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();

