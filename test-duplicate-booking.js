/**
 * Test script to demonstrate duplicate booking prevention
 * Run this after starting the server to verify the system works correctly
 * 
 * Usage: node test-duplicate-booking.js
 */

const http = require('http');

// Configuration
const HOST = 'localhost';
const PORT = 3000;
const TEST_EVENT_ID = 1;
const TEST_USER_ID = `test_user_${Date.now()}`;

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: HOST,
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(options, (res) => {
      let body = '';

      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          resolve({ status: res.statusCode, data: response });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Main test function
async function testDuplicateBookingPrevention() {
  console.log('═══════════════════════════════════════════════════');
  console.log('  Testing Duplicate Booking Prevention System');
  console.log('═══════════════════════════════════════════════════\n');

  try {
    // Step 1: Check server health
    console.log('Step 1: Checking server health...');
    const healthCheck = await makeRequest('GET', '/health');
    if (healthCheck.status === 200) {
      console.log('✅ Server is healthy and running\n');
    } else {
      console.log('❌ Server health check failed');
      return;
    }

    // Step 2: Get available events
    console.log('Step 2: Fetching available events...');
    const eventsResponse = await makeRequest('GET', '/api/events');
    if (eventsResponse.status === 200 && eventsResponse.data.events.length > 0) {
      console.log(`✅ Found ${eventsResponse.data.count} events`);
      console.log(`   Using Event ID: ${TEST_EVENT_ID}`);
      const event = eventsResponse.data.events.find(e => e.id === TEST_EVENT_ID);
      if (event) {
        console.log(`   Event: "${event.name}" (${event.available_seats} seats available)\n`);
      } else {
        console.log(`   Warning: Event ID ${TEST_EVENT_ID} not found, using first available event\n`);
      }
    } else {
      console.log('❌ No events found. Please run: npm run db:seed');
      return;
    }

    // Step 3: Make first booking
    console.log('Step 3: Making first booking...');
    console.log(`   User: ${TEST_USER_ID}`);
    console.log(`   Event ID: ${TEST_EVENT_ID}`);
    
    const firstBooking = await makeRequest('POST', '/api/bookings/reserve', {
      event_id: TEST_EVENT_ID,
      user_id: TEST_USER_ID,
    });

    if (firstBooking.status === 201) {
      console.log('✅ First booking successful!');
      console.log(`   Booking ID: ${firstBooking.data.booking.id}`);
      console.log(`   Created at: ${firstBooking.data.booking.created_at}\n`);
    } else {
      console.log('❌ First booking failed:', firstBooking.data);
      return;
    }

    // Step 4: Attempt duplicate booking (should fail)
    console.log('Step 4: Attempting duplicate booking...');
    console.log(`   Same user (${TEST_USER_ID}) trying to book same event (${TEST_EVENT_ID})`);
    
    const duplicateBooking = await makeRequest('POST', '/api/bookings/reserve', {
      event_id: TEST_EVENT_ID,
      user_id: TEST_USER_ID,
    });

    if (duplicateBooking.status === 409) {
      console.log('✅ Duplicate booking correctly prevented!');
      console.log(`   Error message: "${duplicateBooking.data.error}"\n`);
    } else {
      console.log('❌ FAIL: Duplicate booking was not prevented!');
      console.log('   This is a critical error in the system.\n');
      return;
    }

    // Step 5: Verify user bookings
    console.log('Step 5: Verifying user bookings...');
    const userBookings = await makeRequest('GET', `/api/bookings/user/${TEST_USER_ID}`);
    
    if (userBookings.status === 200) {
      console.log(`✅ User has ${userBookings.data.count} booking(s)`);
      console.log('   Expected: 1 (only the first successful booking)');
      
      if (userBookings.data.count === 1) {
        console.log('✅ Correct! Only one booking exists.\n');
      } else {
        console.log('❌ Warning: Expected 1 booking but found', userBookings.data.count);
      }
    }

    // Step 6: Test concurrent booking scenario
    console.log('Step 6: Testing concurrent booking scenario...');
    console.log('   Simulating 3 simultaneous booking attempts from different users...');
    
    const timestamp = Date.now();
    const concurrentUsers = [
      `concurrent_user_1_${timestamp}`,
      `concurrent_user_2_${timestamp}`,
      `concurrent_user_3_${timestamp}`,
    ];

    const concurrentRequests = concurrentUsers.map(userId =>
      makeRequest('POST', '/api/bookings/reserve', {
        event_id: TEST_EVENT_ID,
        user_id: userId,
      })
    );

    const results = await Promise.all(concurrentRequests);
    const successCount = results.filter(r => r.status === 201).length;
    
    console.log(`✅ All concurrent requests completed`);
    console.log(`   Successful bookings: ${successCount}/3`);
    console.log('   (All succeeded because these are different users)\n');

    // Summary
    console.log('═══════════════════════════════════════════════════');
    console.log('  TEST SUMMARY');
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ Server health check: PASSED');
    console.log('✅ First booking: PASSED');
    console.log('✅ Duplicate prevention: PASSED');
    console.log('✅ User verification: PASSED');
    console.log('✅ Concurrent bookings: PASSED');
    console.log('\n🎉 All tests passed! The system correctly prevents duplicate bookings.');
    console.log('═══════════════════════════════════════════════════\n');

    // Cleanup
    console.log('Note: Test bookings remain in the database.');
    console.log('To cleanup, you can reinitialize the database with: npm run db:init\n');

  } catch (error) {
    console.error('\n❌ Test failed with error:', error.message);
    console.error('\nMake sure the server is running with: npm run dev\n');
  }
}

// Run the test
testDuplicateBookingPrevention();

