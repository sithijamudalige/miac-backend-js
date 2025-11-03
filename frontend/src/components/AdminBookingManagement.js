// src/components/BookingManagement.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function BookingManagement() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterDate, setFilterDate] = useState("");
  const navigate = useNavigate();

  // Fetch all bookings
  const fetchBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:4000/api/admin/bookings");
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Fetch bookings error:", err);
      setError(err.response?.data?.message || "Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booking?")) return;

    try {
      await axios.delete(`http://localhost:4000/api/admin/bookings/${id}`);
      alert("Booking deleted successfully!");
      setShowModal(false);
      fetchBookings();
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "Failed to delete booking");
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await axios.patch(`http://localhost:4000/api/admin/bookings/${bookingId}/status`, {
        status: newStatus
      });
      alert(`Booking status updated to ${newStatus}!`);
      fetchBookings();
      if (selectedBooking && selectedBooking.booking_id === bookingId) {
        setSelectedBooking({ ...selectedBooking, status: newStatus });
      }
    } catch (err) {
      console.error("Update status error:", err);
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedBooking(null);
  };

  // Get status badge color
  const getStatusBadge = (status) => {
    const statusColors = {
      pending: "bg-warning text-dark",
      confirmed: "bg-success",
      cancelled: "bg-danger",
      completed: "bg-info"
    };
    return statusColors[status] || "bg-secondary";
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "short", 
      day: "numeric" 
    });
  };

  // Calculate duration
  const calculateDuration = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return "N/A";
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days} day${days > 1 ? 's' : ''}` : "Same day";
  };

  // Filter bookings by date
  const filteredBookings = filterDate 
    ? bookings.filter(booking => {
        const bookingDate = new Date(booking.created_at).toDateString();
        const selectedDate = new Date(filterDate).toDateString();
        return bookingDate === selectedDate;
      })
    : bookings;

  return (
    <div className="container-fluid mt-4 px-4">
      {/* Header with Add Booking Button */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Booking Management</h2>
        <button 
          className="btn btn-success"
          onClick={() => navigate('/admin/bookings/add')}
        >
          <i className="bi bi-plus-circle"></i> Add Booking
        </button>
      </div>

      {/* Single Date Filter */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center">
            <div className="col-md-4">
              <label className="form-label fw-bold">Filter by Date</label>
              <input 
                type="date" 
                className="form-control"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                placeholder="Select a date"
              />
            </div>
            <div className="col-md-8 d-flex align-items-end">
              {filterDate && (
                <button 
                  className="btn btn-outline-secondary me-3"
                  onClick={() => setFilterDate("")}
                >
                  Clear Filter
                </button>
              )}
              <span className="text-muted">
                Showing {filteredBookings.length} of {bookings.length} bookings
              </span>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading bookings...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          <strong>Error:</strong> {error}
          <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchBookings}>
            Retry
          </button>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="alert alert-info" role="alert">
          {filterDate 
            ? "No bookings found for the selected date." 
            : "No bookings found."}
        </div>
      ) : (
        // TABLE VIEW
        <div className="table-responsive">
          <table className="table table-bordered table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>Booking ID</th>
                <th>Guest Name</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Duration</th>
                <th>Guests</th>
                <th>Total Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.booking_id}>
                  <td><code>#{booking.booking_id}</code></td>
                  <td>
                    <strong>{booking.user_name || "N/A"}</strong>
                    {booking.contact_number && (
                      <div><small className="text-muted">{booking.contact_number}</small></div>
                    )}
                  </td>
                  <td>{booking.room_name || "N/A"}</td>
                  <td>
                    {formatDate(booking.check_in_date)}
                    {booking.check_in_time && (
                      <div><small className="text-muted">{booking.check_in_time}</small></div>
                    )}
                  </td>
                  <td>
                    {formatDate(booking.check_out_date)}
                    {booking.check_out_time && (
                      <div><small className="text-muted">{booking.check_out_time}</small></div>
                    )}
                  </td>
                  <td>{calculateDuration(booking.check_in_date, booking.check_out_date)}</td>
                  <td><span className="badge bg-info">{booking.guests || 1}</span></td>
                  <td><strong>${booking.total_price?.toFixed(2) || '0.00'}</strong></td>
                  <td>
                    <span className={`badge ${getStatusBadge(booking.status)}`}>
                      {booking.status || 'pending'}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-sm btn-info me-1" 
                      onClick={() => handleViewDetails(booking)}
                    >
                      View
                    </button>
                    <div className="btn-group" role="group">
                      <button 
                        className="btn btn-sm btn-success dropdown-toggle" 
                        data-bs-toggle="dropdown"
                      >
                        Status
                      </button>
                      <ul className="dropdown-menu">
                        <li>
                          <button 
                            className="dropdown-item" 
                            onClick={() => handleUpdateStatus(booking.booking_id, 'confirmed')}
                          >
                            Confirm
                          </button>
                        </li>
                        <li>
                          <button 
                            className="dropdown-item" 
                            onClick={() => handleUpdateStatus(booking.booking_id, 'completed')}
                          >
                            Complete
                          </button>
                        </li>
                        <li>
                          <button 
                            className="dropdown-item text-danger" 
                            onClick={() => handleUpdateStatus(booking.booking_id, 'cancelled')}
                          >
                            Cancel
                          </button>
                        </li>
                      </ul>
                    </div>
                    <button 
                      className="btn btn-sm btn-danger ms-1" 
                      onClick={() => handleDelete(booking.booking_id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FULL DETAILS MODAL */}
      {showModal && selectedBooking && (
        <div 
          className="modal fade show" 
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.6)" }}
          onClick={handleCloseModal}
        >
          <div 
            className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">
                  Complete Booking Details - #{selectedBooking.booking_id}
                </h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={handleCloseModal}
                ></button>
              </div>
              
              <div className="modal-body">
                <div className="row">
                  {/* Left Column - Booking Info */}
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Booking Information</h6>
                    <table className="table table-sm table-bordered">
                      <tbody>
                        <tr>
                          <th className="bg-light" width="45%">Booking ID:</th>
                          <td><code>#{selectedBooking.booking_id}</code></td>
                        </tr>
                        <tr>
                          <th className="bg-light">Status:</th>
                          <td>
                            <span className={`badge ${getStatusBadge(selectedBooking.status)}`}>
                              {selectedBooking.status || 'pending'}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <th className="bg-light">Created At:</th>
                          <td>{formatDate(selectedBooking.created_at)}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Room Name:</th>
                          <td><strong>{selectedBooking.room_name || "N/A"}</strong></td>
                        </tr>
                        <tr>
                          <th className="bg-light">Room ID:</th>
                          <td>{selectedBooking.room_id || "N/A"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Total Price:</th>
                          <td>
                            <span className="badge bg-success fs-6">
                              ${selectedBooking.total_price?.toFixed(2) || '0.00'}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <h6 className="text-primary mb-3 mt-4">Guest Information</h6>
                    <table className="table table-sm table-bordered">
                      <tbody>
                        <tr>
                          <th className="bg-light" width="45%">User ID:</th>
                          <td>{selectedBooking.user_id || "N/A"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Guest Name:</th>
                          <td><strong>{selectedBooking.user_name || "N/A"}</strong></td>
                        </tr>
                        <tr>
                          <th className="bg-light">Contact Number:</th>
                          <td>{selectedBooking.contact_number || "N/A"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Number of Guests:</th>
                          <td>
                            <span className="badge bg-info">
                              {selectedBooking.guests || 1} people
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Right Column - Stay Details */}
                  <div className="col-md-6">
                    <h6 className="text-primary mb-3">Stay Details</h6>
                    <table className="table table-sm table-bordered">
                      <tbody>
                        <tr>
                          <th className="bg-light" width="45%">Check-in Date:</th>
                          <td>{formatDate(selectedBooking.check_in_date)}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Check-in Time:</th>
                          <td>{selectedBooking.check_in_time || "Not specified"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Check-out Date:</th>
                          <td>{formatDate(selectedBooking.check_out_date)}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Check-out Time:</th>
                          <td>{selectedBooking.check_out_time || "Not specified"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Duration:</th>
                          <td>
                            <span className="badge bg-secondary">
                              {calculateDuration(selectedBooking.check_in_date, selectedBooking.check_out_date)}
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Special Request Section */}
                    <div className="mt-4">
                      <h6 className="text-primary mb-3">Special Request</h6>
                      <div className="card">
                        <div className="card-body">
                          <p className="mb-0">
                            {selectedBooking.special_request || "No special requests"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <div className="btn-group me-auto">
                  <button 
                    className="btn btn-success" 
                    onClick={() => handleUpdateStatus(selectedBooking.booking_id, 'confirmed')}
                    disabled={selectedBooking.status === 'confirmed'}
                  >
                    <i className="bi bi-check-circle"></i> Confirm
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleUpdateStatus(selectedBooking.booking_id, 'completed')}
                    disabled={selectedBooking.status === 'completed'}
                  >
                    <i className="bi bi-check-all"></i> Complete
                  </button>
                  <button 
                    className="btn btn-warning" 
                    onClick={() => handleUpdateStatus(selectedBooking.booking_id, 'cancelled')}
                    disabled={selectedBooking.status === 'cancelled'}
                  >
                    <i className="bi bi-x-circle"></i> Cancel
                  </button>
                </div>
                <button 
                  className="btn btn-danger" 
                  onClick={() => handleDelete(selectedBooking.booking_id)}
                >
                  <i className="bi bi-trash"></i> Delete Booking
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={handleCloseModal}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}