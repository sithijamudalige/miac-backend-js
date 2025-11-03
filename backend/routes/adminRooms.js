// backend/routes/adminRooms.js
import express from "express";
import multer from "multer";
import path from "path";
import db from "../db.js";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "room-" + uniqueSuffix + path.extname(file.originalname));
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

// POST /api/admin/rooms - Add new room
router.post("/rooms", upload.array("photos", 10), (req, res) => {
  try {
    const { room_id, room_name, description, price, capacity } = req.body;

    if (!room_id || !room_name || !price || !capacity) {
      return res.status(400).json({ 
        error: "room_id, room_name, price, and capacity are required" 
      });
    }

    const photoPaths = req.files 
      ? req.files.map(file => file.path.replace(/\\/g, '/'))
      : [];
    
    const photosJson = JSON.stringify(photoPaths);

    const sql = `
      INSERT INTO rooms (room_id, room_name, description, photos, price, capacity)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(
      sql,
      [room_id, room_name, description || null, photosJson, parseFloat(price), parseInt(capacity)],
      function (err) {
        if (err) {
          console.error("Database error:", err);
          if (err.message.includes("UNIQUE constraint failed")) {
            return res.status(400).json({ error: "Room ID already exists" });
          }
          return res.status(500).json({ error: err.message });
        }

        res.status(201).json({ 
          success: true, 
          room_id: this.lastID,
          message: "Room added successfully"
        });
      }
    );
  } catch (err) {
    console.error("Error adding room:", err);
    res.status(500).json({ error: "Failed to add room" });
  }
});

// GET /api/admin/rooms - Get all rooms
router.get("/rooms", (req, res) => {
  const query = "SELECT * FROM rooms";
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: err.message });
    }
    res.json({ rooms: rows || [] });
  });
});

// ---------------------------
// GET /api/admin/rooms/:id - Get single room
// ---------------------------
router.get("/rooms/:id", (req, res) => {
  const { id } = req.params;
  
  db.get("SELECT * FROM rooms WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: err.message });
    }
    
    if (!row) {
      return res.status(404).json({ message: "Room not found" });
    }
    
    res.json({ room: row });
  });
});

// ---------------------------
// PUT /api/admin/rooms/:id - Update room
// ---------------------------
router.put("/rooms/:id", upload.array("photos", 10), (req, res) => {
  try {
    const { id } = req.params;
    const { room_id, room_name, description, price, capacity } = req.body;

    // Check if room exists
    db.get("SELECT * FROM rooms WHERE id = ?", [id], (err, room) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: err.message });
      }

      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }

      // Build update query dynamically
      let updateFields = [];
      let values = [];

      if (room_id) {
        updateFields.push("room_id = ?");
        values.push(room_id);
      }
      if (room_name) {
        updateFields.push("room_name = ?");
        values.push(room_name);
      }
      if (description !== undefined) {
        updateFields.push("description = ?");
        values.push(description);
      }
      if (price) {
        updateFields.push("price = ?");
        values.push(parseFloat(price));
      }
      if (capacity) {
        updateFields.push("capacity = ?");
        values.push(parseInt(capacity));
      }

      // Handle photo uploads
      if (req.files && req.files.length > 0) {
        const photoPaths = req.files.map(file => file.path.replace(/\\/g, '/'));
        const photosJson = JSON.stringify(photoPaths);
        updateFields.push("photos = ?");
        values.push(photosJson);
      }

      if (updateFields.length === 0) {
        return res.status(400).json({ error: "No fields to update" });
      }

      // Add room ID to values array
      values.push(id);

      const sql = `UPDATE rooms SET ${updateFields.join(", ")} WHERE id = ?`;

      db.run(sql, values, function (err) {
        if (err) {
          console.error("Database error:", err);
          if (err.message.includes("UNIQUE constraint failed")) {
            return res.status(400).json({ error: "Room ID already exists" });
          }
          return res.status(500).json({ error: err.message });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: "Room not found" });
        }

        res.json({ 
          success: true, 
          message: "Room updated successfully",
          changes: this.changes 
        });
      });
    });
  } catch (err) {
    console.error("Error updating room:", err);
    res.status(500).json({ error: "Failed to update room" });
  }
});

// DELETE /api/admin/rooms/:id - Delete a room
router.delete("/rooms/:id", (req, res) => {
  const { id } = req.params;
  
  db.run("DELETE FROM rooms WHERE id = ?", [id], function (err) {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ message: "Room not found" });
    }
    
    res.json({ message: "Room deleted successfully" });
  });
});

export default router;