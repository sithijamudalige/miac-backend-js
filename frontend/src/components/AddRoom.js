// src/components/AddRoom.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AddRoom() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    room_id: "",
    room_name: "",
    description: "",
    price: "",
    capacity: ""
  });
  const [photos, setPhotos] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    setPhotos(files);

    // Create preview URLs
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  const removePhoto = (index) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    const newPreviews = previewUrls.filter((_, i) => i !== index);
    
    // Revoke the removed URL to free memory
    URL.revokeObjectURL(previewUrls[index]);
    
    setPhotos(newPhotos);
    setPreviewUrls(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (!formData.room_id || !formData.room_name || !formData.price || !formData.capacity) {
      setError("Please fill in all required fields");
      setLoading(false);
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append("room_id", formData.room_id);
      submitData.append("room_name", formData.room_name);
      submitData.append("description", formData.description);
      submitData.append("price", formData.price);
      submitData.append("capacity", formData.capacity);

      // Append all photos
      photos.forEach((photo) => {
        submitData.append("photos", photo);
      });

      await axios.post("http://localhost:4000/api/admin/rooms", submitData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      alert("Room added successfully!");
      navigate("/admin/rooms");
    } catch (err) {
      console.error("Add room error:", err);
      setError(err.response?.data?.error || "Failed to add room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">Add New Room</h4>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Room ID */}
                <div className="mb-3">
                  <label className="form-label">
                    Room ID <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="room_id"
                    value={formData.room_id}
                    onChange={handleInputChange}
                    placeholder="e.g., R001, ROOM-A"
                    required
                  />
                  <small className="text-muted">Unique identifier for the room</small>
                </div>

                {/* Room Name */}
                <div className="mb-3">
                  <label className="form-label">
                    Room Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="room_name"
                    value={formData.room_name}
                    onChange={handleInputChange}
                    placeholder="e.g., Deluxe Suite, Conference Room A"
                    required
                  />
                </div>

                {/* Description */}
                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Describe the room features, amenities, etc."
                  />
                </div>

                <div className="row">
                  {/* Price */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Price ($) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  {/* Capacity */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Capacity (people) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      name="capacity"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      placeholder="e.g., 2, 4, 10"
                      required
                    />
                  </div>
                </div>

                {/* Photos */}
                <div className="mb-3">
                  <label className="form-label">Room Photos</label>
                  <input
                    type="file"
                    className="form-control"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoChange}
                  />
                  <small className="text-muted">You can select multiple photos</small>
                </div>

                {/* Photo Previews */}
                {previewUrls.length > 0 && (
                  <div className="mb-3">
                    <label className="form-label">Preview:</label>
                    <div className="row g-2">
                      {previewUrls.map((url, index) => (
                        <div key={index} className="col-md-3">
                          <div className="position-relative">
                            <img
                              src={url}
                              alt={`Preview ${index + 1}`}
                              className="img-thumbnail w-100"
                              style={{ height: "150px", objectFit: "cover" }}
                            />
                            <button
                              type="button"
                              className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1"
                              onClick={() => removePhoto(index)}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Buttons */}
                <div className="d-flex justify-content-between mt-4">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate("/admin/rooms")}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Adding Room...
                      </>
                    ) : (
                      "Add Room"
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