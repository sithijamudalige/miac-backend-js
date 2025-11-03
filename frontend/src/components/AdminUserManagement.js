// src/components/UserManagement.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState("table"); // "table" or "cards"
  const navigate = useNavigate();

  // Fetch all users
  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get("http://localhost:4000/api/admin/users");
      setUsers(res.data.users || []);
    } catch (err) {
      console.error("Fetch users error:", err);
      setError(err.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`http://localhost:4000/api/admin/users/${id}`);
      alert("User deleted successfully!");
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "Failed to delete user");
    }
  };

  const handleEdit = (userId) => {
    navigate(`/admin/edit-user/${userId}`);
  };

  const handleAddUser = () => {
    navigate("/add-user");
  };

  const handleViewDetails = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  return (
    <div className="container-fluid mt-4 px-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">User Management</h2>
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
          <button className="btn btn-success" onClick={handleAddUser}>
            + Add User
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading users...</p>
        </div>
      ) : error ? (
        <div className="alert alert-danger" role="alert">
          <strong>Error:</strong> {error}
          <button className="btn btn-sm btn-outline-danger ms-3" onClick={fetchUsers}>
            Retry
          </button>
        </div>
      ) : users.length === 0 ? (
        <div className="alert alert-info" role="alert">
          No users found. Click "Add User" to create one.
        </div>
      ) : viewMode === "table" ? (
        // TABLE VIEW
        <div className="table-responsive">
          <table className="table table-bordered table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Artist Type</th>
                <th>Contact</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.artist_type || "N/A"}</td>
                  <td>{user.contact_number || "N/A"}</td>
                  <td>
                    <button 
                      className="btn btn-sm btn-info me-2" 
                      onClick={() => handleViewDetails(user)}
                    >
                      View
                    </button>
                    <button 
                      className="btn btn-sm btn-warning me-2" 
                      onClick={() => handleEdit(user.id)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={() => handleDelete(user.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        // CARD VIEW
        <div className="row g-4">
          {users.map((user) => (
            <div key={user.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                  <strong>{user.username}</strong>
                  <span className="badge bg-light text-dark">ID: {user.id}</span>
                </div>
                
                <div className="card-body">
                  {/* Profile Photo */}
                  <div className="text-center mb-3">
                    {user.profile_photo ? (
                      <img 
                        src={`http://localhost:4000/${user.profile_photo}`} 
                        alt="Profile"
                        className="rounded-circle border border-3 border-primary"
                        style={{ width: "120px", height: "120px", objectFit: "cover" }}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/120?text=No+Photo";
                        }}
                      />
                    ) : (
                      <div 
                        className="rounded-circle bg-secondary d-flex align-items-center justify-content-center mx-auto"
                        style={{ width: "120px", height: "120px" }}
                      >
                        <span className="text-white fs-1">{user.username?.[0]?.toUpperCase()}</span>
                      </div>
                    )}
                  </div>

                  {/* User Details */}
                  <table className="table table-sm table-borderless">
                    <tbody>
                      <tr>
                        <td className="text-muted fw-bold" style={{width: "40%"}}>Email:</td>
                        <td className="text-truncate" title={user.email}>{user.email}</td>
                      </tr>
                      <tr>
                        <td className="text-muted fw-bold">Age:</td>
                        <td>{user.age || "N/A"}</td>
                      </tr>
                      <tr>
                        <td className="text-muted fw-bold">Contact:</td>
                        <td>{user.contact_number || "N/A"}</td>
                      </tr>
                      <tr>
                        <td className="text-muted fw-bold">Artist Type:</td>
                        <td>{user.artist_type || "N/A"}</td>
                      </tr>
                      <tr>
                        <td className="text-muted fw-bold">Address:</td>
                        <td className="text-truncate" title={user.address}>{user.address || "N/A"}</td>
                      </tr>
                    </tbody>
                  </table>

                  {/* ID Card Preview */}
                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <small className="text-muted d-block">ID Front:</small>
                      {user.id_card_front ? (
                        <img 
                          src={`http://localhost:4000/${user.id_card_front}`}
                          alt="ID Front"
                          className="img-thumbnail w-100"
                          style={{ height: "60px", objectFit: "cover" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/100x60?text=Error";
                          }}
                        />
                      ) : (
                        <div className="bg-light text-center p-2" style={{ height: "60px" }}>
                          <small className="text-muted">No Image</small>
                        </div>
                      )}
                    </div>
                    <div className="col-6">
                      <small className="text-muted d-block">ID Back:</small>
                      {user.id_card_back ? (
                        <img 
                          src={`http://localhost:4000/${user.id_card_back}`}
                          alt="ID Back"
                          className="img-thumbnail w-100"
                          style={{ height: "60px", objectFit: "cover" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/100x60?text=Error";
                          }}
                        />
                      ) : (
                        <div className="bg-light text-center p-2" style={{ height: "60px" }}>
                          <small className="text-muted">No Image</small>
                        </div>
                      )}
                    </div>
                  </div>

                  <small className="text-muted">
                    Joined: {user.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}
                  </small>
                </div>

                <div className="card-footer bg-light d-flex justify-content-between">
                  <button 
                    className="btn btn-sm btn-info"
                    onClick={() => handleViewDetails(user)}
                  >
                    Full Details
                  </button>
                  <button 
                    className="btn btn-sm btn-warning"
                    onClick={() => handleEdit(user.id)}
                  >
                    Edit
                  </button>
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(user.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS MODAL */}
      {showModal && selectedUser && (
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
                <h5 className="modal-title">Complete User Profile - {selectedUser.username}</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={handleCloseModal}
                ></button>
              </div>
              
              <div className="modal-body">
                <div className="row">
                  {/* Left Column - Basic Info & Profile Photo */}
                  <div className="col-md-4">
                    <div className="text-center mb-4">
                      <h6 className="text-primary mb-3">Profile Photo</h6>
                      {selectedUser.profile_photo ? (
                        <img 
                          src={`http://localhost:4000/${selectedUser.profile_photo}`} 
                          alt="Profile"
                          className="img-fluid rounded shadow-lg"
                          style={{ maxHeight: "300px", objectFit: "cover" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://via.placeholder.com/300?text=No+Photo";
                          }}
                        />
                      ) : (
                        <div className="bg-secondary text-white rounded d-flex align-items-center justify-content-center" 
                             style={{ height: "300px" }}>
                          <span className="fs-1">{selectedUser.username?.[0]?.toUpperCase()}</span>
                        </div>
                      )}
                    </div>

                    <h6 className="text-primary mb-3">Basic Information</h6>
                    <table className="table table-sm table-bordered">
                      <tbody>
                        <tr>
                          <th className="bg-light" width="45%">User ID:</th>
                          <td>{selectedUser.id}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Username:</th>
                          <td>{selectedUser.username}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Email:</th>
                          <td>{selectedUser.email}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Age:</th>
                          <td>{selectedUser.age || "N/A"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Contact:</th>
                          <td>{selectedUser.contact_number || "N/A"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Artist Type:</th>
                          <td>
                            <span className="badge bg-success">
                              {selectedUser.artist_type || "N/A"}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <th className="bg-light">Address:</th>
                          <td>{selectedUser.address || "N/A"}</td>
                        </tr>
                        <tr>
                          <th className="bg-light">Created At:</th>
                          <td>
                            {selectedUser.created_at 
                              ? new Date(selectedUser.created_at).toLocaleString() 
                              : "N/A"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Right Column - ID Card Documents */}
                  <div className="col-md-8">
                    <h6 className="text-primary mb-3">Identity Documents</h6>
                    
                    {/* ID Card Front */}
                    <div className="mb-4">
                      <div className="card">
                        <div className="card-header bg-info text-white">
                          <strong>ID Card - Front Side</strong>
                        </div>
                        <div className="card-body text-center">
                          {selectedUser.id_card_front ? (
                            <img 
                              src={`http://localhost:4000/${selectedUser.id_card_front}`} 
                              alt="ID Front"
                              className="img-fluid rounded shadow"
                              style={{ maxHeight: "400px", maxWidth: "100%" }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://via.placeholder.com/500x300?text=Image+Not+Found";
                              }}
                            />
                          ) : (
                            <div className="alert alert-warning">
                              <i className="bi bi-exclamation-triangle"></i> No ID card front uploaded
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ID Card Back */}
                    <div className="mb-4">
                      <div className="card">
                        <div className="card-header bg-info text-white">
                          <strong>ID Card - Back Side</strong>
                        </div>
                        <div className="card-body text-center">
                          {selectedUser.id_card_back ? (
                            <img 
                              src={`http://localhost:4000/${selectedUser.id_card_back}`} 
                              alt="ID Back"
                              className="img-fluid rounded shadow"
                              style={{ maxHeight: "400px", maxWidth: "100%" }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "https://via.placeholder.com/500x300?text=Image+Not+Found";
                              }}
                            />
                          ) : (
                            <div className="alert alert-warning">
                              <i className="bi bi-exclamation-triangle"></i> No ID card back uploaded
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  className="btn btn-warning" 
                  onClick={() => {
                    handleCloseModal();
                    handleEdit(selectedUser.id);
                  }}
                >
                  <i className="bi bi-pencil"></i> Edit User
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={() => handleDelete(selectedUser.id)}
                >
                  <i className="bi bi-trash"></i> Delete User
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