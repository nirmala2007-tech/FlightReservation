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

app.get('/', (req, res) => {
    res.send('Flight Reservation System Backend is Running!');
});

app.get('/api/test-db', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ success: true, message: 'MySQL connected successfully!' });
    } catch (error) {
        console.error('MYSQL ERROR:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

const PORT = process.env.PORT || 5000;

// Fictional inventory for college-project demonstrations only.
// It covers popular Indian city pairs for the next 90 days.
// These are NOT real airline schedules or real-world bookable flights.
const DEMO_CITIES = [
    { name: 'Bengaluru', code: 'BLR' },
    { name: 'Delhi', code: 'DEL' },
    { name: 'Mumbai', code: 'BOM' },
    { name: 'Chennai', code: 'MAA' },
    { name: 'Hyderabad', code: 'HYD' },
    { name: 'Kolkata', code: 'CCU' },
    { name: 'Pune', code: 'PNQ' },
    { name: 'Ahmedabad', code: 'AMD' },
    { name: 'Kochi', code: 'COK' },
    { name: 'Goa', code: 'GOI' },
    { name: 'Jaipur', code: 'JAI' },
    { name: 'Lucknow', code: 'LKO' }
];

const pad2 = value => String(value).padStart(2, '0');

const buildDemoFlights = () => {
    const flights = [];
    const today = new Date();
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

    for (let day = 0; day < 90; day++) {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + day);
        const yyyy = date.getUTCFullYear();
        const mm = pad2(date.getUTCMonth() + 1);
        const dd = pad2(date.getUTCDate());
        const datePart = `${String(yyyy).slice(-2)}${mm}${dd}`;

        for (let i = 0; i < DEMO_CITIES.length; i++) {
            for (let j = 0; j < DEMO_CITIES.length; j++) {
                if (i === j) continue;

                const from = DEMO_CITIES[i];
                const to = DEMO_CITIES[j];
                const slot = (i * 7 + j * 3 + day) % 4;
                const departureHour = [6, 10, 14, 18][slot];
                const durationMinutes = 120 + ((i * 11 + j * 7) % 100);
                const departure = new Date(Date.UTC(yyyy, Number(mm) - 1, Number(dd), departureHour, 0));
                const arrival = new Date(departure.getTime() + durationMinutes * 60000);
                const sqlDateTime = value =>
                    `${value.getUTCFullYear()}-${pad2(value.getUTCMonth() + 1)}-${pad2(value.getUTCDate())} ${pad2(value.getUTCHours())}:${pad2(value.getUTCMinutes())}:00`;

                flights.push([
                    `D${datePart}${from.code}${to.code}`,
                    'SkyBook Demo Air',
                    from.name,
                    to.name,
                    sqlDateTime(departure),
                    sqlDateTime(arrival),
                    120,
                    120,
                    3500 + ((i * 431 + j * 257) % 5500),
                    'SCHEDULED'
                ]);
            }
        }
    }
    return flights;
};

const seedDemoFlights = async () => {
    const flights = buildDemoFlights();
    const batchSize = 300;
    let inserted = 0;

    for (let start = 0; start < flights.length; start += batchSize) {
        const batch = flights.slice(start, start + batchSize);
        const placeholders = batch.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
        const values = batch.flat();
        const [result] = await db.query(
            `INSERT IGNORE INTO flights
             (flight_number, airline, source, destination, departure_time,
              arrival_time, total_seats, available_seats, price, status)
             VALUES ${placeholders}`,
            values
        );
        inserted += result.affectedRows || 0;
    }

    console.log(`Demo inventory ready: ${inserted} new sample flights across 12 Indian cities for 90 days (not real airline data).`);
};

const startServer = async () => {
    try {
        await seedDemoFlights();
    } catch (error) {
        console.error('Demo inventory seed failed:', error.message);
        console.error('The API will still start; check the database schema/connection.');
    }

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
