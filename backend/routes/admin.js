// backend/routes/admin.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");

// ---------------------------
// Hardcoded admin credentials
// ---------------------------
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD_HASH = bcrypt.hashSync("admin123", 10); // hashed password

// ---------------------------
// Admin login
// ---------------------------
router.post("/login", express.json(), async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ error: "Username and password required" });

  // Check credentials
  const match = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);

  if (username === ADMIN_USERNAME && match) {
    return res.json({
      success: true,
      admin: { username: ADMIN_USERNAME },
      message: "Login successful",
    });
  } else {
    return res.status(401).json({ error: "Invalid credentials" });
  }
});

module.exports = router;
