// src/components/RoomManagement.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function RoomManagement() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState("table"); // "table" or "cards"
  const navigate = useNavigate();

  // Fetch all rooms
  const fetchRooms = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:4000/api/admin/rooms");
      setRooms(res.data.rooms || []);
    } catch (err) {
      console.error("Fetch rooms error:", err);
      setError(err.response?.data?.message || "Failed to fetch rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      await axios.delete(`http://localhost:4000/api/admin/rooms/${id}`);
      alert("Room deleted successfully!");
      setShowModal(false);
      fetchRooms();
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "Failed to delete room");
    }
  };

  const handleEdit = (roomId) => {
    navigate(`/admin/edit-room/${roomId}`);
  };

  const handleAddRoom = () => {
    navigate("/admin/add-room");
  };

  const handleViewDetails = (room) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedRoom(null);
  };

  // Parse photos string to array
  const parsePhotos = (photosString) => {
    if (!photosString) return [];
    try {
      return JSON.parse(photosString);
    } catch {
      return photosString.split(',').map(p => p.trim()).filter(p => p);
    }
  };

  return (
    <div className="container-fluid mt-4 px-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Room Management</h2>
        <div>
          <div className="btn-group me-3">
            <button 
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('table')}
            >
              Table View
            </button>
            <button 
              className={`btn btn-sm ${viewMode === 'cards' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setViewMode('cards')}
            >
              Card View
            </button>
          </div>
          <button className="btn btn-success" onClick={handleAddRoom}>
            + Add Room
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading rooms...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          <strong>Error:</strong> {error}
          <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchRooms}>
            Retry
          </button>
        </div>
      ) : rooms.length === 0 ? (
        <div className="alert alert-info" role="alert">
          No rooms found. Click "Add Room" to create one.
        </div>
      ) : viewMode === "table" ? (
        // TABLE VIEW
        <div className="table-responsive">
          <table className="table table-bordered table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Room ID</th>
                <th>Room Name</th>
                <th>Price</th>
                <th>Capacity</th>
                <th>Photos</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((room) => {
                const photos = parsePhotos(room.photos);
                return (
                  <tr key={room.id}>
                    <td>{room.id}</td>
                    <td><code>{room.room_id}</code></td>
                    <td>{room.room_name}</td>
                    <td><strong>${room.price?.toFixed(2)}</strong></td>
                    <td>{room.capacity} people</td>
                    <td>
                      {photos.length > 0 ? (
                        <img 
                          src={`http://localhost:4000/${photos[0]}`}
                          alt="Room"
                          width="50"
                          height="50"
                          className="rounded"
                          style={{ objectFit: "cover" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/50?text=No+Img";
                          }}
                        />
                      ) : (
                        <span className="text-muted">No photos</span>
                      )}
                      {photos.length > 1 && (
                        <small className="ms-2 text-muted">+{photos.length - 1} more</small>
                      )}
                    </td>
                    <td>
                      <button 
                        className="btn btn-sm btn-info me-2" 
                        onClick={() => handleViewDetails(room)}
                      >
                        View
                      </button>
                      <button 
                        className="btn btn-sm btn-warning me-2" 
                        onClick={() => handleEdit(room.id)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-sm btn-danger" 
                        onClick={() => handleDelete(room.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        // CARD VIEW
        <div className="row g-4">
          {rooms.map((room) => {
            const photos = parsePhotos(room.photos);
            const mainPhoto = photos.length > 0 ? photos[0] : null;
            
            return (
              <div key={room.id} className="col-md-6 col-lg-4">
                <div className="card h-100 shadow-sm">
                  {/* Room Photo Header */}
                  <div style={{ height: "200px", overflow: "hidden", position: "relative" }}>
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
                        <span className="text-white fs-3">No Image</span>
                      </div>
                    )}
                    {photos.length > 1 && (
                      <span 
                        className="position-absolute top-0 end-0 m-2 badge bg-dark"
                        style={{ fontSize: "0.8rem" }}
                      >
                        📷 {photos.length} photos
                      </span>
                    )}
                    <span className="position-absolute bottom-0 start-0 m-2 badge bg-success fs-5">
                      ${room.price?.toFixed(2)}
                    </span>
                  </div>

                  <div className="card-body">
                    <h5 className="card-title text-primary">{room.room_name}</h5>
                    <p className="text-muted mb-2">
                      <small><code>Room ID: {room.room_id}</code></small>
                    </p>

                    <table className="table table-sm table-borderless mb-2">
                      <tbody>
                        <tr>
                          <td className="text-muted fw-bold" width="40%">Capacity:</td>
                          <td>
                            <span className="badge bg-info">{room.capacity} people</span>
                          </td>
                        </tr>
                        <tr>
                          <td className="text-muted fw-bold">Description:</td>
                          <td>
                            <small className="text-truncate d-block" title={room.description}>
                              {room.description 
                                ? (room.description.length > 60 
                                    ? room.description.substring(0, 60) + "..." 
                                    : room.description)
                                : "No description"}
                            </small>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="card-footer bg-light d-flex justify-content-between">
                    <button 
                      className="btn btn-sm btn-info"
                      onClick={() => handleViewDetails(room)}
                    >
                      Full Details
                    </button>
                    <button 
                      className="btn btn-sm btn-warning"
                      onClick={() => handleEdit(room.id)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(room.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL DETAILS MODAL */}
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
                <h5 className="modal-title">Complete Room Details - {selectedRoom.room_name}</h5>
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
                          <th className="bg-light" width="45%">Database ID:</th>
                          <td>{selectedRoom.id}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Room ID:</th>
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
                        <tr>
                          <th className="bg-light">Description:</th>
                          <td>{selectedRoom.description || "No description provided"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Total Photos:</th>
                          <td>{parsePhotos(selectedRoom.photos).length} images</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Right Column - Photo Gallery */}
                  <div className="col-md-8">
                    <h6 className="text-primary mb-3">Photo Gallery</h6>
                    
                    {parsePhotos(selectedRoom.photos).length > 0 ? (
                      <div className="row g-3">
                        {parsePhotos(selectedRoom.photos).map((photo, index) => (
                          <div key={index} className="col-md-6">
                            <div className="card">
                              <div className="card-header bg-info text-white">
                                <small><strong>Photo {index + 1}</strong></small>
                              </div>
                              <div className="card-body p-2">
                                <img 
                                  src={`http://localhost:4000/${photo}`} 
                                  alt={`Room photo ${index + 1}`}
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
                        <i className="bi bi-exclamation-triangle"></i> No photos uploaded for this room
                      </div>
                    )}
                  </div>
                </div>

                {/* Full Description Section */}
                {selectedRoom.description && (
                  <div className="mt-4">
                    <h6 className="text-primary mb-3">Full Description</h6>
                    <div className="card">
                      <div className="card-body">
                        <p className="mb-0">{selectedRoom.description}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button 
                  className="btn btn-warning" 
                  onClick={() => {
                    handleCloseModal();
                    handleEdit(selectedRoom.id);
                  }}
                >
                  <i className="bi bi-pencil"></i> Edit Room
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={() => handleDelete(selectedRoom.id)}
                >
                  <i className="bi bi-trash"></i> Delete Room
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