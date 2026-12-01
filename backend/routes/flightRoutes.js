
const express = require('express');
const router = express.Router();

const {
    searchFlights,
    addFlight,
    getAllFlights,
    updateFlight,
    cancelFlight
} = require('../controllers/flightController');

const verifyToken = require('../middleware/authMiddleware');
const verifyAdmin = require('../middleware/adminMiddleware');

// Search flights (Public)
router.get('/search', searchFlights);

// View all flights (Admin only)
router.get('/all', verifyToken, verifyAdmin, getAllFlights);

// Add flight (Admin only)
router.post('/', verifyToken, verifyAdmin, addFlight);

// Update flight (Admin only)
router.put('/:id', verifyToken, verifyAdmin, updateFlight);

// Cancel flight (Admin only)
router.patch('/:id/cancel', verifyToken, verifyAdmin, cancelFlight);

module.exports = router;
