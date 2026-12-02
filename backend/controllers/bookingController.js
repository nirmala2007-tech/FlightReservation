
const db = require('../config/db');
const { randomUUID } = require('crypto');

// Book a flight
const bookFlight = async (req, res) => {
    let connection;

    try {
        const { flight_id, passengers } = req.body;

        // Validate input
        if (!flight_id || !Array.isArray(passengers) ||
            passengers.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Flight ID and passenger details are required'
            });
        }

        // Validate passenger details
        for (const passenger of passengers) {
            if (
                !passenger.passenger_name ||
                !Number.isInteger(Number(passenger.age)) ||
                Number(passenger.age) <= 0 ||
                !['Male', 'Female', 'Other'].includes(passenger.gender)
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide valid passenger details'
                });
            }
        }

        // Get logged-in user's ID from JWT
        const user_id = req.user.user_id;

        // Start database transaction
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Lock the selected flight row
        const [flights] = await connection.query(
            `SELECT * FROM flights
             WHERE flight_id = ?
             AND status = 'SCHEDULED'
             FOR UPDATE`,
            [flight_id]
        );

        if (flights.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Flight not found or unavailable'
            });
        }

        const flight = flights[0];
        const passengerCount = passengers.length;

        // Check available seats
        if (flight.available_seats < passengerCount) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'Not enough seats available'
            });
        }

        // Calculate total amount
        const totalAmount = Number(flight.price) * passengerCount;

        // Generate booking reference
        const bookingReference = 'FRS-' + randomUUID()
            .replace(/-/g, '').substring(0, 10).toUpperCase();

        // Create booking
        const [bookingResult] = await connection.query(
            `INSERT INTO bookings
             (booking_reference, user_id, flight_id,
              total_amount, booking_status)
             VALUES (?, ?, ?, ?, 'CONFIRMED')`,
            [bookingReference, user_id, flight_id, totalAmount]
        );

        const bookingId = bookingResult.insertId;

        // Insert passenger details
        for (const passenger of passengers) {
            await connection.query(
                `INSERT INTO passengers
                 (booking_id, passenger_name, age, gender)
                 VALUES (?, ?, ?, ?)`,
                [
                    bookingId,
                    passenger.passenger_name.trim(),
                    Number(passenger.age),
                    passenger.gender
                ]
            );
        }

        // Update available seats
        await connection.query(
            `UPDATE flights
             SET available_seats = available_seats - ?
             WHERE flight_id = ?`,
            [passengerCount, flight_id]
        );

        // Commit transaction
        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Flight booked successfully',
            booking_reference: bookingReference,
            booking_id: bookingId,
            total_amount: totalAmount,
            passengers: passengerCount
        });

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Booking Rollback Error:', rollbackError);
            }
        }

        console.error('Booking Error:', error);

        res.status(500).json({
            success: false,
            message: 'Server error while booking flight'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


const getMyBookings = async (req, res) => {
    try {
        const user_id = req.user.user_id;

        const [bookings] = await db.query(
            `SELECT
                b.booking_id,
                b.booking_reference,
                b.booking_date,
                b.total_amount,
                b.booking_status,
                f.flight_number,
                f.airline,
                f.source,
                f.destination,
                f.departure_time,
                f.arrival_time
             FROM bookings b
             JOIN flights f ON b.flight_id = f.flight_id
             WHERE b.user_id = ?
             ORDER BY b.booking_date DESC`,
            [user_id]
        );

        res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error('Booking History Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve booking history'
        });
    }
};

const cancelBooking = async (req, res) => {
    let connection;

    try {
        connection = await db.getConnection();
        const user_id = req.user.user_id;
        const { booking_reference } = req.params;

        await connection.beginTransaction();

        const [bookings] = await connection.query(
            `SELECT * FROM bookings
             WHERE booking_reference = ? AND user_id = ?
             FOR UPDATE`,
            [booking_reference, user_id]
        );

        if (bookings.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const booking = bookings[0];

        if (booking.booking_status === 'CANCELLED') {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Booking is already cancelled'
            });
        }

        const [passengers] = await connection.query(
            'SELECT passenger_id FROM passengers WHERE booking_id = ?',
            [booking.booking_id]
        );

        await connection.query(
            `UPDATE bookings
             SET booking_status = 'CANCELLED'
             WHERE booking_id = ?`,
            [booking.booking_id]
        );

        await connection.query(
            `UPDATE flights
             SET available_seats = available_seats + ?
             WHERE flight_id = ?`,
            [passengers.length, booking.flight_id]
        );

        await connection.commit();

        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            booking_reference
        });

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Cancel Booking Rollback Error:', rollbackError);
            }
        }
        console.error('Cancel Booking Error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to cancel booking'
        });
    } finally {
        if (connection) connection.release();
    }
};

module.exports = { bookFlight, getMyBookings, cancelBooking };
