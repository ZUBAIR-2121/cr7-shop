// ============================================================
//  db.js  —  MySQL Connection
//  Place this file next to server.js
// ============================================================

const mysql = require("mysql2");

const db = mysql.createConnection({
  host:     "localhost",
  user:     "root",          // 👈 apna MySQL username
  password: "",              // 👈 apna MySQL password
  database: "cr7_shop",
});

db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err.message);
    process.exit(1);
  }
  console.log("✅ Connected to MySQL — cr7_shop database");
});

module.exports = db;
