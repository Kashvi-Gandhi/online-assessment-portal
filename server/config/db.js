const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME || 'ai_sample',
    options: {
        encrypt: true, // 👈 CHANGED FROM false TO true
        trustServerCertificate: true // Retain true for local dev/self-signed certs
    },
    port: parseInt(process.env.DB_PORT) || 1433
};

// Create a singleton connection pool
const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('✅ Connected to MS SQL Server successfully!');
        return pool;
    })
    .catch(err => {
        console.error('❌ Database Connection Failed! Check .env settings: ', err);
    });

module.exports = {
    sql,
    poolPromise
};