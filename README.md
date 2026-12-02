# Flight Reservation System

## Project structure
- `frontend/`: static HTML, CSS and JavaScript (deploy on Netlify with publish directory `frontend`).
- `backend/`: Node.js + Express API (deploy as a Render Web Service with root directory `backend`).
- `database/schema.sql`: creates the MySQL database and tables.

## Local setup
1. Install Node.js and MySQL.
2. In MySQL Workbench, run `database/schema.sql`.
3. Open a terminal in `backend` and run `npm install`.
4. Copy `.env.example` to `.env` inside `backend/`; fill in the local MySQL credentials and a long random JWT secret. Never commit `.env`.
5. Keep `DB_SSL=false` for a typical local MySQL setup.
6. Run `npm run dev` from `backend/`.
7. Serve `frontend/` with VS Code Live Server.
8. Open the frontend using the local Live Server URL. The frontend selects localhost API for localhost/127.0.0.1.

## Deployment configuration

### Netlify
- Repository: this GitHub repository
- Base directory: leave blank
- Build command: leave blank
- Publish directory: `frontend`
- Deploy preview builds are useful for checking frontend changes, but they do not prove that API/database functions work.

### Render
- Service type: Web Service
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Add environment variables: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, and `JWT_SECRET`. Render supplies `PORT` automatically.
- Set `DB_SSL=true` when the hosted database requires TLS; otherwise use the provider's documented connection settings.

**Important:** Render must be able to reach the MySQL server over the network. A MySQL server running only on a developer's laptop is not reachable by Render or other group members. Use a hosted MySQL service and its connection details for a shared public deployment. Do not put database credentials in frontend files or GitHub.

## Create an admin test account
1. Register a normal test account through the website's Register page.
2. In the hosted database SQL editor, open and run `database/admin_setup.sql` after replacing the placeholder with that account's email address.
3. Log in with the same email and password. The backend reads the role from the database when issuing the JWT; the account should now have admin access.
4. Keep the admin password private and use a dedicated test account, not a personal account.

## API smoke checks
- `GET /` should return the backend running message.
- `GET /api/test-db` should return `success: true` only when the configured MySQL database is reachable.
- Then test registration, login, flight search, booking, booking history, booking cancellation, and admin operations with real test accounts and data.

## Before sharing with the group
- Confirm the Render `/api/test-db` endpoint succeeds.
- Confirm the Netlify site can register and log in using the deployed API.
- Search for a seeded/created flight, book it, verify booking history, cancel it, and confirm available seats are restored.
- Verify admin login and admin-only flight operations.
- Update `test_cases.md` only with outcomes actually observed. Do not mark tests as passed based only on code inspection.
