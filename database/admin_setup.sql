-- Run only after registering the intended administrator through the website.
-- Replace the email below with that registered account's exact email address.
-- This promotes that account; it does not create a new user or set a password.

USE flight_reservation;

UPDATE users
SET role = 'ADMIN'
WHERE email = 'REPLACE_WITH_ADMIN_EMAIL';

-- Verify that exactly the intended account has the ADMIN role.
SELECT user_id, full_name, email, role
FROM users
WHERE email = 'REPLACE_WITH_ADMIN_EMAIL';
