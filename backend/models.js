// backend/models.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Database file path (in a "data" folder)
const dbPath = path.join(__dirname, 'data', 'guesthouse.db');

// Connect to the database (creates file if not exist)
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Error connecting to database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database:', dbPath);
  }
});

// =========================
// Create Users Table
// =========================
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      age INTEGER,
      address TEXT,
      password TEXT NOT NULL,
      contact_number TEXT,
      profile_photo TEXT,
      artist_type TEXT,
      id_card_front TEXT,
      id_card_back TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ Error creating users table:', err.message);
    else console.log('✅ Users table ready.');
  });
});

// Export the db object for use in other files
module.exports = db;
