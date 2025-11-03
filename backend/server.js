import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js"; 
import adminUsersRoutes from "./routes/adminUsers.js";
import bookingRoutes from "./routes/bookingRoutes.js";

import adminRoomsRoutes from "./routes/adminRooms.js";

const app = express();

app.use(express.json());
app.use(cors());
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminUsersRoutes);
app.use("/api/admin", adminRoomsRoutes);
app.use("/api/admin", bookingRoutes);

app.listen(4000, () => console.log("✅ Server running on http://localhost:4000"));