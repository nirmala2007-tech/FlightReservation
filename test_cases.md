# Flight Reservation System – Test Cases

**Execution status:** Not yet re-verified against the current deployed build. Update each result only after running the test.

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC01 | Registration | Register a new customer | Account created successfully | Not yet tested | Not verified |
| TC02 | Login | Login with valid credentials | User logged in successfully | Not yet tested | Not verified |
| TC03 | Login | Login with invalid credentials | Error message displayed | Not yet tested | Not verified |
| TC04 | Flight Search | Search available flights | Matching flights displayed | Not yet tested | Not verified |
| TC05 | Booking | Book available seats | Booking confirmed and seats reduced | Not yet tested | Not verified |
| TC06 | My Bookings | View customer bookings | Booking details displayed | Not yet tested | Not verified |
| TC07 | Cancellation | Cancel a booking | Booking cancelled and seats restored | Not yet tested | Not verified |
| TC08 | Admin Login | Login with valid admin credentials | Admin dashboard opened | Not yet tested | Not verified |
| TC09 | Admin | View all flights | Flight list displayed | Not yet tested | Not verified |
| TC10 | Admin | Add a new flight | Flight added successfully | Not yet tested | Not verified |
| TC11 | Admin | Update flight details | Flight details updated | Not yet tested | Not verified |
| TC12 | Admin | Cancel a flight | Flight status changed to CANCELLED | Not yet tested | Not verified |

## Notes
- Use a test database and test accounts; do not use real customer information.
- Admin routes require a user whose database role is `ADMIN`. Registration creates customer accounts by default.
- A successful Netlify deploy preview confirms only that the frontend build was served. It does not verify backend or database functionality.
