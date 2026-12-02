const mysql = require('mysql2/promise');
require('dotenv').config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    // Enable TLS for hosted databases; keep it off for a typical local MySQL setup.
    ssl: process.env.DB_SSL === 'true' ? {} : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    enableKeepAlive: true,
    allowPublicKeyRetrieval: true
});

module.exports = db;
