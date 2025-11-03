// backend/routes/adminUsers.js
import express from "express";
import multer from "multer";
import path from "path";
import bcrypt from "bcryptjs";
import db from "../db.js";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "user-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  }
});

// ---------------------------
// GET /api/admin/users - Get all users
// ---------------------------
router.get("/users", (req, res) => {
  const query = "SELECT * FROM users";
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: err.message });
    }
    res.json({ users: rows || [] });
  });
});

// ---------------------------
// GET /api/admin/users/:id - Get single user
// ---------------------------
router.get("/users/:id", (req, res) => {
  const { id } = req.params;
  
  db.get("SELECT * FROM users WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: err.message });
    }
    
    if (!row) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Don't send password to frontend
    delete row.password;
    res.json({ user: row });
  });
});

// ---------------------------
// PUT /api/admin/users/:id - Update user
// ---------------------------
router.put("/users/:id", upload.fields([
  { name: "profile_photo", maxCount: 1 },
  { name: "id_card_front", maxCount: 1 },
  { name: "id_card_back", maxCount: 1 },
]), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      username,
      email,
      age,
      address,
      password,
      contact_number,
      artist_type,
    } = req.body;

    // Check if user exists
    db.get("SELECT * FROM users WHERE id = ?", [id], async (err, user) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Build update query dynamically
      let updateFields = [];
      let values = [];

      if (username) {
        updateFields.push("username = ?");
        values.push(username);
      }
      if (email) {
        updateFields.push("email = ?");
        values.push(email);
      }
      if (age) {
        updateFields.push("age = ?");
        values.push(age);
      }
      if (address) {
        updateFields.push("address = ?");
        values.push(address);
      }
      if (contact_number) {
        updateFields.push("contact_number = ?");
        values.push(contact_number);
      }
      if (artist_type) {
        updateFields.push("artist_type = ?");
        values.push(artist_type);
      }

      // Hash new password if provided
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        updateFields.push("password = ?");
        values.push(hashedPassword);
      }

      // Handle photo uploads
      if (req.files?.profile_photo) {
        const photoPath = req.files.profile_photo[0].path.replace(/\\/g, '/');
        updateFields.push("profile_photo = ?");
        values.push(photoPath);
      }
      if (req.files?.id_card_front) {
        const photoPath = req.files.id_card_front[0].path.replace(/\\/g, '/');
        updateFields.push("id_card_front = ?");
        values.push(photoPath);
      }
      if (req.files?.id_card_back) {
        const photoPath = req.files.id_card_back[0].path.replace(/\\/g, '/');
        updateFields.push("id_card_back = ?");
        values.push(photoPath);
      }

      if (updateFields.length === 0) {
        return res.status(400).json({ error: "No fields to update" });
      }

      // Add user ID to values array
      values.push(id);

      const sql = `UPDATE users SET ${updateFields.join(", ")} WHERE id = ?`;

      db.run(sql, values, function (err) {
        if (err) {
          console.error("Database error:", err);
          if (err.message.includes("UNIQUE constraint failed")) {
            return res.status(400).json({ error: "Email already exists" });
          }
          return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: "User not found" });
        }

        res.json({ 
          success: true, 
          message: "User updated successfully",
          changes: this.changes 
        });
      });
    });
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ error: "Failed to update user" });
  }
});

// ---------------------------
// DELETE /api/admin/users/:id - Delete a user
// ---------------------------
router.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  
  db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({ message: "User deleted successfully" });
  });
});

// ---------------------------
// Temporary route to fix existing image paths
// ---------------------------
router.get("/fix-paths", (req, res) => {
  db.all("SELECT id, profile_photo, id_card_front, id_card_back FROM users", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    rows.forEach(user => {
      const updates = {
        profile_photo: user.profile_photo?.replace(/\\/g, '/'),
        id_card_front: user.id_card_front?.replace(/\\/g, '/'),
        id_card_back: user.id_card_back?.replace(/\\/g, '/')
      };
      
      db.run(
        "UPDATE users SET profile_photo = ?, id_card_front = ?, id_card_back = ? WHERE id = ?",
        [updates.profile_photo, updates.id_card_front, updates.id_card_back, user.id]
      );
    });
    
    res.json({ message: "Paths fixed!" });
  });
});

export default router;