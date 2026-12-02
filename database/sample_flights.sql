-- Optional demo data for development/testing only.
-- Run after database/schema.sql. These are fictional sample flights, not live airline schedules.
USE flight_reservation;

INSERT INTO flights
(flight_number, airline, source, destination, departure_time, arrival_time,
 total_seats, available_seats, price, status)
VALUES
('DEMO101', 'SkyBook Demo Air', 'Bengaluru', 'Delhi', '2027-01-15 08:00:00', '2027-01-15 10:45:00', 120, 120, 5500.00, 'SCHEDULED'),
('DEMO202', 'SkyBook Demo Air', 'Delhi', 'Bengaluru', '2027-01-15 14:00:00', '2027-01-15 16:45:00', 120, 120, 5700.00, 'SCHEDULED'),
('DEMO303', 'SkyBook Demo Air', 'Bengaluru', 'Mumbai', '2027-01-16 09:30:00', '2027-01-16 11:15:00', 100, 100, 4200.00, 'SCHEDULED'),
('DEMO404', 'SkyBook Demo Air', 'Mumbai', 'Chennai', '2027-01-16 13:00:00', '2027-01-16 14:50:00', 90, 90, 3900.00, 'SCHEDULED');
