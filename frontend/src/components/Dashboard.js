import React, { useEffect, useState } from "react";
import API from "../api";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("user"));
    if (stored) {
      // Fetch user data
      API.get(`/auth/current/${stored.id}`).then((res) =>
        setUser(res.data.user)
      );
    }

    // Fetch rooms
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:4000/api/admin/rooms");
      setRooms(res.data.rooms || []);
    } catch (err) {
      console.error("Fetch rooms error:", err);
      setError("Failed to load rooms");
    } finally {
      setLoading(false);
    }
  };

  const parsePhotos = (photosString) => {
    if (!photosString) return [];
    try {
      return JSON.parse(photosString);
    } catch {
      return photosString.split(',').map(p => p.trim()).filter(p => p);
    }
  };

  const handleViewDetails = (room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedRoom(null);
  };

  const handleBookRoom = (room) => {
    // Navigate to booking page with room ID
    navigate(`/booking/${room.id}`);
  };

  const handleMyBookings = () => {
    // Navigate to my bookings page
    navigate('/my-bookings');
  };

  if (!user) return <h3 className="text-center mt-5">Loading user...</h3>;

  return (
    <div className="container-fluid mt-4 px-4">
      {/* User Welcome Section */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body bg-primary text-white">
          <div className="row align-items-center">
            <div className="col-md-6">
              <h2 className="mb-1">Welcome, {user.username}! 👋</h2>
              <p className="mb-0">
                <strong>Email:</strong> {user.email} | 
                <strong> Artist Type:</strong> {user.artist_type || "N/A"}
              </p>
            </div>
            <div className="col-md-6 d-flex justify-content-end align-items-center gap-3">
              {/* My Bookings Button */}
              <button 
                className="btn btn-light btn-lg shadow"
                onClick={handleMyBookings}
              >
                <i className="bi bi-calendar-check-fill me-2"></i>
                My Bookings
              </button>
              
              {user.profile_photo && (
                <img 
                  src={`http://localhost:4000/${user.profile_photo}`}
                  alt="Profile"
                  className="rounded-circle border border-3 border-white"
                  style={{ width: "80px", height: "80px", objectFit: "cover" }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = "none";
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Available Rooms Section */}
      <div className="mb-4">
        <h3 className="text-primary mb-3">
          <i className="bi bi-door-open"></i> Available Rooms
        </h3>
        
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Loading rooms...</p>
          </div>
        ) : error ? (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        ) : rooms.length === 0 ? (
          <div className="alert alert-info" role="alert">
            <i className="bi bi-info-circle"></i> No rooms available at the moment.
          </div>
        ) : (
          <div className="row g-4">
            {rooms.map((room) => {
              const photos = parsePhotos(room.photos);
              const mainPhoto = photos.length > 0 ? photos[0] : null;
              
              return (
                <div key={room.id} className="col-md-6 col-lg-4 col-xl-3">
                  <div className="card h-100 shadow-sm hover-shadow" style={{ cursor: "pointer", transition: "all 0.3s" }}>
                    {/* Room Photo */}
                    <div 
                      style={{ height: "200px", overflow: "hidden", position: "relative" }}
                      onClick={() => handleViewDetails(room)}
                    >
                      {mainPhoto ? (
                        <img 
                          src={`http://localhost:4000/${mainPhoto}`} 
                          alt={room.room_name}
                          className="w-100 h-100"
                          style={{ objectFit: "cover" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/400x200?text=No+Image";
                          }}
                        />
                      ) : (
                        <div className="w-100 h-100 bg-secondary d-flex align-items-center justify-content-center">
                          <span className="text-white fs-3">🏠</span>
                        </div>
                      )}
                      
                      {/* Photo Count Badge */}
                      {photos.length > 1 && (
                        <span className="position-absolute top-0 end-0 m-2 badge bg-dark">
                          📷 {photos.length}
                        </span>
                      )}
                      
                      {/* Price Badge */}
                      <span className="position-absolute bottom-0 start-0 m-2 badge bg-success fs-5">
                        ${room.price?.toFixed(2)}
                      </span>
                    </div>

                    <div className="card-body">
                      <h5 className="card-title text-primary mb-2">{room.room_name}</h5>
                      <p className="text-muted small mb-2">
                        <code>ID: {room.room_id}</code>
                      </p>
                      
                      <p className="card-text small text-truncate mb-3" style={{ maxHeight: "40px" }}>
                        {room.description || "No description available"}
                      </p>

                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-info">
                          <i className="bi bi-people"></i> {room.capacity} people
                        </span>
                        <span className="text-success fw-bold">${room.price}</span>
                      </div>
                    </div>

                    <div className="card-footer bg-light d-flex gap-2">
                      <button 
                        className="btn btn-sm btn-outline-primary flex-fill"
                        onClick={() => handleViewDetails(room)}
                      >
                        View Details
                      </button>
                      <button 
                        className="btn btn-sm btn-success flex-fill"
                        onClick={() => handleBookRoom(room)}
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Room Details Modal */}
      {showModal && selectedRoom && (
        <div 
          className="modal fade show" 
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.6)" }}
          onClick={handleCloseModal}
        >
          <div 
            className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">{selectedRoom.room_name}</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={handleCloseModal}
                ></button>
              </div>
              
              <div className="modal-body">
                <div className="row">
                  {/* Left Column - Room Info */}
                  <div className="col-md-4">
                    <h6 className="text-primary mb-3">Room Information</h6>
                    <table className="table table-sm table-bordered">
                      <tbody>
                        <tr>
                          <th className="bg-light" width="45%">Room ID:</th>
                          <td><code>{selectedRoom.room_id}</code></td>
                        </tr>
                        <tr>
                          <th className="bg-light">Room Name:</th>
                          <td><strong>{selectedRoom.room_name}</strong></td>
                        </tr>
                        <tr>
                          <th className="bg-light">Price:</th>
                          <td>
                            <span className="badge bg-success fs-6">
                              ${selectedRoom.price?.toFixed(2)}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <th className="bg-light">Capacity:</th>
                          <td>
                            <span className="badge bg-info">
                              {selectedRoom.capacity} people
                            </span>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Description */}
                    {selectedRoom.description && (
                      <div className="mt-3">
                        <h6 className="text-primary mb-2">Description</h6>
                        <p className="small">{selectedRoom.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Right Column - Photo Gallery */}
                  <div className="col-md-8">
                    <h6 className="text-primary mb-3">Room Gallery</h6>
                    
                    {parsePhotos(selectedRoom.photos).length > 0 ? (
                      <div className="row g-3">
                        {parsePhotos(selectedRoom.photos).map((photo, index) => (
                          <div key={index} className="col-md-6">
                            <div className="card">
                              <div className="card-body p-2">
                                <img 
                                  src={`http://localhost:4000/${photo}`} 
                                  alt={`Room view ${index + 1}`}
                                  className="img-fluid rounded shadow"
                                  style={{ width: "100%", height: "250px", objectFit: "cover" }}
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://via.placeholder.com/400x250?text=Image+Not+Found";
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="alert alert-warning">
                        No photos available for this room
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  className="btn btn-success btn-lg" 
                  onClick={() => handleBookRoom(selectedRoom)}
                >
                  <i className="bi bi-calendar-check"></i> Book This Room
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

      <style>{`
        .hover-shadow:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 16px rgba(0,0,0,0.2) !important;
        }
      `}</style>
    </div>
  );
}