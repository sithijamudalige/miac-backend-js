// src/components/AddBooking.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AddBooking() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [nightsCount, setNightsCount] = useState(0);
  const [pricePerNight, setPricePerNight] = useState(0);
  
  const [formData, setFormData] = useState({
    user_id: "",
    user_name: "",
    room_id: "",
    room_name: "",
    check_in_date: "",
    check_in_time: "",
    check_out_date: "",
    check_out_time: "",
    special_request: "",
    contact_number: "",
    guests: 1,
    total_price: 0,
    status: "pending"
  });

  const [errors, setErrors] = useState({});

  // Fetch users and rooms on component mount
  useEffect(() => {
    fetchUsers();
    fetchRooms();
  }, []);

  // Calculate total price when dates or room changes
  useEffect(() => {
    calculateTotalPrice();
  }, [formData.check_in_date, formData.check_out_date, pricePerNight]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/admin/users");
      console.log("Users fetched:", res.data.users);
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Error fetching users:", err);
      alert("Failed to fetch users. Please check the console for details.");
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/admin/rooms");
      console.log("Rooms fetched:", res.data.rooms);
      setRooms(res.data.rooms || []);
    } catch (err) {
      console.error("Error fetching rooms:", err);
      alert("Failed to fetch rooms. Please check the console for details.");
    }
  };

  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    
    if (end <= start) return 0;
    
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  const calculateTotalPrice = () => {
    const nights = calculateNights(formData.check_in_date, formData.check_out_date);
    setNightsCount(nights);
    
    if (nights > 0 && pricePerNight > 0) {
      const total = nights * pricePerNight;
      setFormData(prev => ({
        ...prev,
        total_price: total
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        total_price: 0
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleUserChange = (e) => {
    const userId = e.target.value;
    const selectedUser = users.find(u => u.id === parseInt(userId));
    
    console.log("Selected user:", selectedUser);
    
    setFormData(prev => ({
      ...prev,
      user_id: userId,
      user_name: selectedUser ? selectedUser.name : "",
      contact_number: selectedUser?.phone || prev.contact_number
    }));
  };

  const handleRoomChange = (e) => {
    const roomId = e.target.value;
    const selectedRoom = rooms.find(r => r.id === parseInt(roomId));
    
    console.log("Selected room:", selectedRoom);
    
    if (selectedRoom) {
      setPricePerNight(selectedRoom.price);
      setFormData(prev => ({
        ...prev,
        room_id: roomId,
        room_name: selectedRoom.name
      }));
    } else {
      setPricePerNight(0);
      setFormData(prev => ({
        ...prev,
        room_id: roomId,
        room_name: "",
        total_price: 0
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.user_id) newErrors.user_id = "Please select a user";
    if (!formData.room_id) newErrors.room_id = "Please select a room";
    if (!formData.check_in_date) newErrors.check_in_date = "Check-in date is required";
    if (!formData.check_out_date) newErrors.check_out_date = "Check-out date is required";
    if (!formData.contact_number) newErrors.contact_number = "Contact number is required";
    if (!formData.guests || formData.guests < 1) newErrors.guests = "Number of guests must be at least 1";

    // Validate dates
    if (formData.check_in_date && formData.check_out_date) {
      const checkIn = new Date(formData.check_in_date);
      const checkOut = new Date(formData.check_out_date);
      
      if (checkOut <= checkIn) {
        newErrors.check_out_date = "Check-out date must be after check-in date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      console.log("Submitting booking data:", formData);
      await axios.post("http://localhost:4000/api/admin/bookings", formData);
      alert("Booking created successfully!");
      navigate("/admin/bookings");
    } catch (err) {
      console.error("Error creating booking:", err);
      alert(err.response?.data?.message || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Are you sure you want to cancel? All unsaved changes will be lost.")) {
      navigate("/admin/bookings");
    }
  };

  return (
    <div className="container-fluid mt-4 px-4">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="mb-0">Add New Booking</h2>
            <button 
              className="btn btn-secondary"
              onClick={handleCancel}
            >
              <i className="bi bi-arrow-left"></i> Back to Bookings
            </button>
          </div>

          {/* Form Card */}
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">Booking Information</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="row">
                  {/* Guest Information Section */}
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Guest Information</h6>
                    
                    {/* User Selection */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Select User <span className="text-danger">*</span>
                      </label>
                      <select
                        name="user_id"
                        className={`form-select ${errors.user_id ? 'is-invalid' : ''}`}
                        value={formData.user_id}
                        onChange={handleUserChange}
                        required
                      >
                        <option value="">-- Select a User --</option>
                        {users.map(user => (
                          <option key={user.id} value={user.id}>
                            {user.name} {user.email && `(${user.email})`}
                          </option>
                        ))}
                      </select>
                      {errors.user_id && (
                        <div className="invalid-feedback">{errors.user_id}</div>
                      )}
                    </div>

                    {/* Guest Name (Auto-filled) */}
                    {formData.user_name && (
                      <div className="mb-3">
                        <label className="form-label fw-bold">
                          Guest Name 
                          <span className="badge bg-success ms-2">✓ Auto-filled</span>
                        </label>
                        <input
                          type="text"
                          name="user_name"
                          className="form-control bg-light"
                          value={formData.user_name}
                          readOnly
                        />
                      </div>
                    )}

                    {/* Contact Number */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Contact Number <span className="text-danger">*</span>
                      </label>
                      <input
                        type="tel"
                        name="contact_number"
                        className={`form-control ${errors.contact_number ? 'is-invalid' : ''}`}
                        value={formData.contact_number}
                        onChange={handleChange}
                        placeholder="Enter contact number"
                        required
                      />
                      {errors.contact_number && (
                        <div className="invalid-feedback">{errors.contact_number}</div>
                      )}
                      <small className="text-muted">Auto-filled from user if available</small>
                    </div>

                    {/* Number of Guests */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Number of Guests <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        name="guests"
                        className={`form-control ${errors.guests ? 'is-invalid' : ''}`}
                        value={formData.guests}
                        onChange={handleChange}
                        min="1"
                        required
                      />
                      {errors.guests && (
                        <div className="invalid-feedback">{errors.guests}</div>
                      )}
                    </div>
                  </div>

                  {/* Room & Booking Details Section */}
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Room & Booking Details</h6>
                    
                    {/* Room Selection */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Select Room <span className="text-danger">*</span>
                      </label>
                      <select
                        name="room_id"
                        className={`form-select ${errors.room_id ? 'is-invalid' : ''}`}
                        value={formData.room_id}
                        onChange={handleRoomChange}
                        required
                      >
                        <option value="">-- Select a Room --</option>
                        {rooms.map(room => (
                          <option key={room.id} value={room.id}>
                            {room.name} - ${room.price}/night
                          </option>
                        ))}
                      </select>
                      {errors.room_id && (
                        <div className="invalid-feedback">{errors.room_id}</div>
                      )}
                    </div>

                    {/* Room Name (Auto-filled) */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Room Name
                        <span className="badge bg-info ms-2">Auto-filled</span>
                      </label>
                      <input
                        type="text"
                        name="room_name"
                        className="form-control bg-light"
                        value={formData.room_name}
                        readOnly
                        placeholder="Select a room above"
                      />
                    </div>

                    {/* Price Per Night (Display Only) */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">Price Per Night ($)</label>
                      <input
                        type="text"
                        className="form-control bg-light"
                        value={pricePerNight > 0 ? `$${pricePerNight.toFixed(2)}` : '-'}
                        readOnly
                      />
                    </div>

                    {/* Booking Status */}
                    <div className="mb-3">
                      <label className="form-label fw-bold">Booking Status</label>
                      <select
                        name="status"
                        className="form-select"
                        value={formData.status}
                        onChange={handleChange}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>
                </div>

                <hr className="my-4" />

                {/* Check-in/Check-out Section */}
                <div className="row">
                  <div className="col-12">
                    <h6 className="text-primary mb-3">Stay Details</h6>
                  </div>

                  {/* Check-in Date */}
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Check-in Date <span className="text-danger">*</span>
                      </label>
                      <input
                        type="date"
                        name="check_in_date"
                        className={`form-control ${errors.check_in_date ? 'is-invalid' : ''}`}
                        value={formData.check_in_date}
                        onChange={handleChange}
                        required
                      />
                      {errors.check_in_date && (
                        <div className="invalid-feedback">{errors.check_in_date}</div>
                      )}
                    </div>
                  </div>

                  {/* Check-in Time */}
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Check-in Time</label>
                      <input
                        type="time"
                        name="check_in_time"
                        className="form-control"
                        value={formData.check_in_time}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* Check-out Date */}
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Check-out Date <span className="text-danger">*</span>
                      </label>
                      <input
                        type="date"
                        name="check_out_date"
                        className={`form-control ${errors.check_out_date ? 'is-invalid' : ''}`}
                        value={formData.check_out_date}
                        onChange={handleChange}
                        required
                      />
                      {errors.check_out_date && (
                        <div className="invalid-feedback">{errors.check_out_date}</div>
                      )}
                    </div>
                  </div>

                  {/* Check-out Time */}
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Check-out Time</label>
                      <input
                        type="time"
                        name="check_out_time"
                        className="form-control"
                        value={formData.check_out_time}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* Number of Nights & Total Price Display */}
                  {nightsCount > 0 && (
                    <div className="col-12">
                      <div className="alert alert-info d-flex align-items-center">
                        <i className="bi bi-info-circle-fill me-2"></i>
                        <div>
                          <strong>Stay Duration:</strong> {nightsCount} night{nightsCount !== 1 ? 's' : ''}
                          {pricePerNight > 0 && (
                            <span className="ms-3">
                              <strong>Calculation:</strong> ${pricePerNight.toFixed(2)} × {nightsCount} = ${formData.total_price.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <hr className="my-4" />

                {/* Total Price Section */}
                <div className="row">
                  <div className="col-12">
                    <h6 className="text-primary mb-3">Payment Details</h6>
                    
                    <div className="mb-3">
                      <label className="form-label fw-bold">
                        Total Price ($)
                        <span className="badge bg-success ms-2">Auto-calculated</span>
                      </label>
                      <input
                        type="number"
                        name="total_price"
                        className="form-control form-control-lg bg-light"
                        value={formData.total_price}
                        onChange={handleChange}
                        step="0.01"
                        min="0"
                      />
                      <small className="text-muted">
                        Automatically calculated based on room price × number of nights. Can be manually adjusted if needed.
                      </small>
                    </div>
                  </div>
                </div>

                <hr className="my-4" />

                {/* Special Request */}
                <div className="row">
                  <div className="col-12">
                    <h6 className="text-primary mb-3">Additional Information</h6>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Special Request</label>
                      <textarea
                        name="special_request"
                        className="form-control"
                        rows="4"
                        value={formData.special_request}
                        onChange={handleChange}
                        placeholder="Enter any special requests or notes..."
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={handleCancel}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-success"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle"></i> Create Booking
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}