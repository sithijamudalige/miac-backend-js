// src/components/AddUser.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AddUser() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    age: "",
    address: "",
    password: "",
    contact_number: "",
    artist_type: "",
  });

  const [files, setFiles] = useState({
    profile_photo: null,
    id_card_front: null,
    id_card_back: null,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) =>
        formData.append(key, value)
      );
      Object.entries(files).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });

      // Connect to backend signup route
      const res = await axios.post("http://localhost:4000/api/auth/signup", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("User added successfully!");
      console.log(res.data);
      navigate("/admin/users"); // redirect to user management table
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to add user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Add User</h2>
      <form className="col-md-6 mx-auto" onSubmit={handleSubmit}>
        <input
          className="form-control mb-3"
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          required
        />
        <input
          className="form-control mb-3"
          name="email"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          className="form-control mb-3"
          name="age"
          placeholder="Age"
          type="number"
          value={form.age}
          onChange={handleChange}
        />
        <input
          className="form-control mb-3"
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
        />
        <input
          className="form-control mb-3"
          name="password"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <input
          className="form-control mb-3"
          name="contact_number"
          placeholder="Contact Number"
          value={form.contact_number}
          onChange={handleChange}
        />
        <select
          className="form-control mb-3"
          name="artist_type"
          value={form.artist_type}
          onChange={handleChange}
          required
        >
          <option value="">Select Artist Type</option>
          <option value="Singer">Singer</option>
          <option value="Dancer">Dancer</option>
          <option value="Musician">Musician</option>
          <option value="Painter">Painter</option>
          <option value="Actor">Actor</option>
          <option value="Photographer">Photographer</option>
        </select>

        <label className="form-label">Profile Photo</label>
        <input
          type="file"
          name="profile_photo"
          className="form-control mb-2"
          accept="image/*"
          onChange={handleFileChange}
        />
        {files.profile_photo && <small>{files.profile_photo.name}</small>}

        <label className="form-label mt-3">ID Card Front</label>
        <input
          type="file"
          name="id_card_front"
          className="form-control mb-2"
          accept="image/*"
          onChange={handleFileChange}
        />
        {files.id_card_front && <small>{files.id_card_front.name}</small>}

        <label className="form-label mt-3">ID Card Back</label>
        <input
          type="file"
          name="id_card_back"
          className="form-control mb-2"
          accept="image/*"
          onChange={handleFileChange}
        />
        {files.id_card_back && <small>{files.id_card_back.name}</small>}

        <button
          className="btn btn-success w-100 mt-3"
          type="submit"
          disabled={loading}
        >
          {loading ? "Adding..." : "Add User"}
        </button>
      </form>
    </div>
  );
}
