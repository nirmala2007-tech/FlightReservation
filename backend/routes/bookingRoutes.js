const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/authMiddleware');
const { bookFlight, getMyBookings, cancelBooking } = require('../controllers/bookingController');

// Book a flight
router.post('/', verifyToken, bookFlight);
// View booking history
router.get('/my-bookings', verifyToken, getMyBookings);
// Cancel a booking
router.patch('/:booking_reference/cancel', verifyToken, cancelBooking);
module.exports = router;