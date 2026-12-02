require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const flightRoutes = require('./routes/flightRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/bookings', bookingRoutes);

// Homepage test
app.get('/', (req, res) => {
    res.send('Flight Reservation System Backend is Running!');
});

// MySQL connection test
app.get('/api/test-db', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            success: true,
            message: 'MySQL connected successfully!'
        });

    } catch (error) {
        console.error('MYSQL ERROR:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

const PORT = process.env.PORT || 5000;

// Add one clearly labelled fictional flight for the group's 4 Dec 2026 test.
// INSERT IGNORE plus the unique flight_number makes this safe on every restart.
const startServer = async () => {
    try {
        const [seedResult] = await db.query(
            `INSERT IGNORE INTO flights
             (flight_number, airline, source, destination,
              departure_time, arrival_time, total_seats,
              available_seats, price, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULED')
             ON DUPLICATE KEY UPDATE
             airline = VALUES(airline), source = VALUES(source),
             destination = VALUES(destination), departure_time = VALUES(departure_time),
             arrival_time = VALUES(arrival_time), total_seats = VALUES(total_seats),
             available_seats = GREATEST(available_seats, VALUES(available_seats)),
             price = VALUES(price), status = 'SCHEDULED'`,
            [
                'DEMO41226',
                'SkyBook Demo Air',
                'Bengaluru',
                'Delhi',
                '2026-12-04 09:00:00',
                '2026-12-04 11:45:00',
                120,
                120,
                5500
            ]
        );

        console.log(
            seedResult.affectedRows
                ? 'Added demo flight DEMO41226 for 4 Dec 2026.'
                : 'Demo flight DEMO41226 already exists; no duplicate added.'
        );
    } catch (error) {
        // Keep the API available even if the optional demo-data insert fails.
        console.error('Demo flight seed failed:', error.message);
    }

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer();