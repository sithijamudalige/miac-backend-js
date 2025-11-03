// backend/routes/auth.js
import express from "express";
import sqlite3 from "sqlite3";
import multer from "multer";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import db from "../db.js";
import nodemailer from "nodemailer";

const router = express.Router();

// Fix __dirname (ESM doesn't have it)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -------------------------
// Ensure uploads folder exists
// -------------------------
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// -------------------------
// Multer config
// -------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// -------------------------
// Email setup (Gmail SMTP)
// -------------------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "sithijamudalige15@gmail.com",
    pass: "abxupretjnwbfrtb", // ⚠️ app password only
  },
});

// -------------------------
// Helper: Promisify db methods
// -------------------------
const dbGet = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbRun = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

// ---------------------------
// 1️⃣ Signup - create new user
// ---------------------------
router.post(
  "/signup",
  upload.fields([
    { name: "profile_photo", maxCount: 1 },
    { name: "id_card_front", maxCount: 1 },
    { name: "id_card_back", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const {
        username,
        email,
        age,
        address,
        password,
        contact_number,
        artist_type,
      } = req.body;

      if (!username || !email || !password)
        return res
          .status(400)
          .json({ error: "username, email, and password required" });

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Get file paths and normalize them for URLs
      const profile_photo = req.files.profile_photo?.[0]?.path?.replace(/\\/g, '/') || null;
      const id_card_front = req.files.id_card_front?.[0]?.path?.replace(/\\/g, '/') || null;
      const id_card_back = req.files.id_card_back?.[0]?.path?.replace(/\\/g, '/') || null;

      const sql = `
        INSERT INTO users
        (username, email, age, address, password, contact_number, artist_type, profile_photo, id_card_front, id_card_back)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const values = [
        username,
        email,
        age,
        address,
        hashedPassword,
        contact_number,
        artist_type,
        profile_photo,
        id_card_front,
        id_card_back,
      ];

      const result = await dbRun(sql, values);
      res.json({ success: true, user_id: result.lastID });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Signup failed" });
    }
  }
);

// ---------------------------
// 2️⃣ Login - check credentials
// ---------------------------
router.post("/login", express.json(), async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "email and password required" });

    const user = await dbGet("SELECT * FROM users WHERE email=?", [email]);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid email or password" });

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        artist_type: user.artist_type,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------
// 3️⃣ Get current user by ID
// ---------------------------
router.get("/current/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const row = await dbGet(
      `SELECT id, username, email, age, address, contact_number, artist_type, profile_photo, id_card_front, id_card_back
       FROM users WHERE id=?`,
      [userId]
    );
    if (!row) return res.status(404).json({ error: "User not found" });
    res.json({ user: row });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------
// 4️⃣ POST /api/auth/forgot-password
// ---------------------------
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate code and expiry
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 min

    await dbRun(
      "UPDATE users SET reset_code = ?, reset_code_expiry = ? WHERE email = ?",
      [code, expiry, email]
    );

    // Send email
    await transporter.sendMail({
      from: "sithijamudalige15@gmail.com",
      to: email,
      subject: "Password Reset Code",
      text: `Your reset code is: ${code}. It expires in 10 minutes.`,
    });

    res.json({ message: "Reset code sent to email" });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ message: "Error sending reset code" });
  }
});

// ---------------------------
// 5️⃣ POST /api/auth/reset-password
// ---------------------------
router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, new_password } = req.body;

    console.log("Reset password request:", { email, code, new_password: "***" });

    if (!email || !code || !new_password) {
      return res.status(400).json({ 
        message: "Email, code, and new password are required" 
      });
    }

    const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) {
      console.log("User not found:", email);
      return res.status(404).json({ message: "User not found" });
    }

    console.log("User found:", { 
      email: user.email, 
      reset_code: user.reset_code, 
      expiry: user.reset_code_expiry 
    });

    if (!user.reset_code || String(user.reset_code).trim() !== String(code).trim()) {
      console.log("Code mismatch:", { 
        stored: user.reset_code, 
        provided: code 
      });
      return res.status(400).json({ message: "Invalid reset code" });
    }

    if (!user.reset_code_expiry || new Date(user.reset_code_expiry) < new Date()) {
      console.log("Code expired:", user.reset_code_expiry);
      return res.status(400).json({ message: "Reset code expired" });
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    await dbRun(
      "UPDATE users SET password = ?, reset_code = NULL, reset_code_expiry = NULL WHERE email = ?",
      [hashedPassword, email]
    );

    console.log("Password reset successful for:", email);
    res.json({ message: "Password reset successfully" });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ message: "Error resetting password" });
  }
});

// ---------------------------
// 6️⃣ POST /api/auth/change-password
// ---------------------------
router.post("/change-password", async (req, res) => {
  try {
    const { user_id, current_password, new_password } = req.body;

    if (!user_id) return res.status(401).json({ message: "Not logged in" });
    if (!current_password || !new_password)
      return res.status(400).json({ message: "Current and new passwords are required" });

    const user = await dbGet("SELECT * FROM users WHERE id = ?", [user_id]);
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(current_password, user.password);
    if (!match) return res.status(400).json({ message: "Invalid current password" });

    const hashedPassword = await bcrypt.hash(new_password, 10);
    await dbRun("UPDATE users SET password = ? WHERE id = ?", [hashedPassword, user_id]);

    res.json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ message: "Error changing password" });
  }
});

export default router;