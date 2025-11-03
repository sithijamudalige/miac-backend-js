// src/App.js
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./components/Welcome";
import Login from "./components/Login";
import Signup from "./components/Signup";
import "bootstrap/dist/css/bootstrap.min.css";
import Dashboard from "./components/Dashboard";
import FrogotPassword from "./components/FrogotPassword";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import AdminUserManagement from "./components/AdminUserManagement";
import AdminBookingManagement from "./components/AdminBookingManagement";
import AddUsers from "./components/AddUsers";
import AdminRoomManagement from "./components/AdminRoomManagement";
import AddRoom from "./components/AddRoom";
import EditUser from "./components/EditUser";
import EditRoom from "./components/EditRoom";
import Booking from "./components/Booking";
import AddBooking from "./components/AddBooking";
import MyBooking from "./components/MyBooking";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/frogot-password" element={<FrogotPassword />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<AdminUserManagement />} />
        <Route path="/admin/bookings" element={<AdminBookingManagement />} />
        <Route path="/add-user" element={<AddUsers />} />
        <Route path="/admin/rooms" element={<AdminRoomManagement />} />
        <Route path="/admin/add-room" element={<AddRoom />} />
        <Route path="/admin/edit-user/:id" element={<EditUser />} />
        <Route path="/admin/edit-room/:id" element={<EditRoom />} />
        <Route path="/booking/:roomId" element={<Booking />} />
        <Route path="/admin/bookings" element={<AdminBookingManagement />} />
        <Route path="/admin/bookings/add" element={<AddBooking />} />
        <Route path="/my-bookings" element={<MyBooking />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
