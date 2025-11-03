// src/components/AdminDashboard.js
import React from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Admin Dashboard</h2>
      <div className="d-flex flex-column align-items-center gap-3">
        <button
          className="btn btn-primary w-50"
          onClick={() => navigate("/admin/users")}
        >
          User Management
        </button>

        <button
          className="btn btn-success w-50"
          onClick={() => navigate("/admin/bookings")}
        >
          Booking Management
        </button>

        <button
          className="btn btn-warning w-50"
          onClick={() => navigate("/admin/rooms")}
        >
          Rooms Management
        </button>
      </div>
    </div>
  );
}
