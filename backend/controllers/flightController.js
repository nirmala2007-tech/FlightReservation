
const db = require('../config/db');

// Normalize common city-name variants to the names used in the flight database.
const normalizeCity = (value) => {
    const city = String(value || '').trim().toLowerCase();
    const aliases = {
        'bangalore': 'bengaluru',
        'bengaluru': 'bengaluru',
        'bombay': 'mumbai',
        'mumbai': 'mumbai',
        'madras': 'chennai',
        'chennai': 'chennai',
        'calcutta': 'kolkata',
        'kolkata': 'kolkata',
        'cochin': 'kochi',
        'kochi': 'kochi',
        'panjim': 'goa',
        'goa': 'goa',
        'trivandrum': 'kochi',
        'hyderabad': 'hyderabad',
        'pune': 'pune',
        'ahmedabad': 'ahmedabad',
        'jaipur': 'jaipur',
        'lucknow': 'lucknow'
    };

    return aliases[city] || city;
};

// Search Available Flights
const searchFlights = async (req, res) => {
    try {
        const { source, destination, date } = req.query;

        if (!source || !destination || !date) {
            return res.status(400).json({
                success: false,
                message: 'Source, destination and date are required'
            });
        }

        const normalizedSource = normalizeCity(source);
        const normalizedDestination = normalizeCity(destination);
        console.log('Flight search request:', { source, destination, date, normalizedSource, normalizedDestination });

        const [flights] = await db.query(
            `SELECT flight_id, flight_number, airline, source,
                    destination, departure_time, arrival_time,
                    available_seats, price
             FROM flights
             WHERE LOWER(TRIM(source)) = ?
             AND LOWER(TRIM(destination)) = ?
             AND DATE(departure_time) = ?
             AND available_seats > 0
             AND status = 'SCHEDULED'
             ORDER BY departure_time ASC`,
            [normalizedSource, normalizedDestination, date]
        );

        console.log('Flight search matches:', flights.length);
        res.status(200).json({
            success: true,
            count: flights.length,
            flights
        });

    } catch (error) {
        console.error('Flight Search Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while searching flights'
        });
    }
};

// Add New Flight (Admin)
const addFlight = async (req, res) => {
    try {
        const {
            flight_number, airline, source, destination,
            departure_time, arrival_time, total_seats, price
        } = req.body;

        if (!flight_number || !airline || !source || !destination ||
            !departure_time || !arrival_time ||
            total_seats == null || price == null) {
            return res.status(400).json({
                success: false,
                message: 'All flight details are required'
            });
        }

        if (new Date(departure_time) >= new Date(arrival_time) ||
            !Number.isInteger(Number(total_seats)) ||
            Number(total_seats) <= 0 || !Number.isFinite(Number(price)) ||
            Number(price) < 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid flight dates, seat count or price'
            });
        }

        const [result] = await db.query(
            `INSERT INTO flights
             (flight_number, airline, source, destination,
              departure_time, arrival_time, total_seats,
              available_seats, price, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'SCHEDULED')`,
            [
                flight_number, airline, source, destination,
                departure_time, arrival_time,
                Number(total_seats), Number(total_seats), Number(price)
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Flight added successfully',
            flight_id: result.insertId
        });

    } catch (error) {
        console.error('Add Flight Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to add flight. Check whether the flight number already exists.'
        });
    }
};

// View All Flights (Admin)
const getAllFlights = async (req, res) => {
    try {
        const [flights] = await db.query(
            'SELECT * FROM flights ORDER BY departure_time ASC'
        );

        res.status(200).json({
            success: true,
            count: flights.length,
            flights
        });

    } catch (error) {
        console.error('Get Flights Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to retrieve flights'
        });
    }
};

// Update Flight Details (Admin)
const updateFlight = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            airline, source, destination,
            departure_time, arrival_time, price
        } = req.body;

        const fields = [];
        const values = [];

        const updates = {
            airline, source, destination,
            departure_time, arrival_time, price
        };

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                fields.push(`${key} = ?`);
                values.push(value);
            }
        }

        if (fields.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least one field to update'
            });
        }

        if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid flight price'
            });
        }

        if (departure_time && arrival_time &&
            new Date(departure_time) >= new Date(arrival_time)) {
            return res.status(400).json({
                success: false,
                message: 'Arrival time must be after departure time'
            });
        }

        values.push(id);

        const [result] = await db.query(
            `UPDATE flights SET ${fields.join(', ')} WHERE flight_id = ?`,
            values
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Flight not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Flight updated successfully'
        });

    } catch (error) {
        console.error('Update Flight Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to update flight'
        });
    }
};

// Cancel Flight (Admin)
const cancelFlight = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            `UPDATE flights
             SET status = 'CANCELLED'
             WHERE flight_id = ?
             AND status = 'SCHEDULED'`,
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Scheduled flight not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Flight cancelled successfully'
        });

    } catch (error) {
        console.error('Cancel Flight Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to cancel flight'
        });
    }
};

module.exports = {
    searchFlights,
    addFlight,
    getAllFlights,
    updateFlight,
    cancelFlight
};