// backend/db.js
import sqlite3 from "sqlite3";
import path from "path";

sqlite3.verbose();
const dbPath = path.join(process.cwd(), "database.sqlite");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("❌ Failed to connect to DB:", err.message);
  else console.log("✅ Connected to SQLite DB");
});

db.configure("busyTimeout", 5000);

db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT,
      email TEXT UNIQUE,
      age INTEGER,
      address TEXT,
      password TEXT,
      contact_number TEXT,
      artist_type TEXT,
      profile_photo TEXT,
      id_card_front TEXT,
      id_card_back TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Rooms table
  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id TEXT UNIQUE,
      room_name TEXT,
      description TEXT,
      photos TEXT,
      price REAL,
      capacity INTEGER
    )
  `);

  // Bookings table
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      booking_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_name TEXT,
      room_id INTEGER,
      room_name TEXT,
      check_in_date TEXT NOT NULL,
      check_in_time TEXT,
      check_out_date TEXT NOT NULL,
      check_out_time TEXT,
      special_request TEXT,
      contact_number TEXT,
      guests INTEGER,
      total_price REAL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error("❌ Error creating bookings table:", err.message);
    } else {
      console.log("✅ Bookings table ready");
    }
  });
});

export default db;