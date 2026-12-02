# Flight Reservation System – Test Cases

**Execution status:** Partial verification completed on 2 Dec 2026. Only tests explicitly observed are marked Passed.

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC01 | Registration | Register a new customer | Account created successfully | Not yet tested | Not verified |
| TC02 | Login | Login with valid credentials | User logged in successfully | Not yet tested | Not verified |
| TC03 | Login | Login with invalid credentials | Error message displayed | Not yet tested | Not verified |
| TC04 | Flight Search | Search Bangalore to Delhi for 4 Dec 2026 | Matching flights displayed | Website displayed demo flight DEMO41226 (Bengaluru → Delhi, 4 Dec 2026); backend log recorded 1 matching result | Passed |
| TC05 | Booking | Book available seats | Booking confirmed and seats reduced | Not yet tested | Not verified |
| TC06 | My Bookings | View customer bookings | Booking details displayed | Not yet tested | Not verified |
| TC07 | Cancellation | Cancel a booking | Booking cancelled and seats restored | Not yet tested | Not verified |
| TC08 | Admin Login | Login with valid admin credentials | Admin dashboard opened | Not yet tested | Not verified |
| TC09 | Admin | View all flights | Flight list displayed | Not yet tested | Not verified |
| TC10 | Admin | Add a new flight | Flight added successfully | Not yet tested | Not verified |
| TC11 | Admin | Update flight details | Flight details updated | Not yet tested | Not verified |
| TC12 | Admin | Cancel a flight | Flight status changed to CANCELLED | Not yet tested | Not verified |

## Deployment and database checks

- Netlify production deployment: Ready.
- Render backend deployment: Live.
- MySQL connectivity: Previously returned `success: true` from `GET /api/test-db`.
- Flight search: Verified for Bangalore/Bengaluru → Delhi on 4 Dec 2026.
- Demo flight `DEMO41226` is fictional test data, not a real airline schedule.

## Notes

- Use test accounts and test data; do not use real customer information.
- Admin routes require a user whose database role is `ADMIN`. Registration creates customer accounts by default.
- The admin account promotion SQL is in `database/admin_setup.sql`; it must be run in the hosted database for the intended registered test account.
- A successful deployment does not prove that registration, login, booking, cancellation, or admin operations work.
- Do not mark any unverified test as passed without observing its actual result.
