// src/components/Signup.js
import React, { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Signup() {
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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFiles({ ...files, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) =>
        formData.append(key, value)
      );
      Object.entries(files).forEach(([key, value]) => {
        if (value) formData.append(key, value);
      });

      const res = await API.post("/auth/signup", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Signup successful!");
      console.log(res.data);
      navigate("/login");
    } catch (err) {
      console.error(err);
      alert("Signup failed!");
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Sign Up</h2>
      <form className="col-md-6 mx-auto" onSubmit={handleSubmit}>
        {/* Username */}
        <input
          className="form-control mb-3"
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          required
        />

        {/* Email */}
        <input
          className="form-control mb-3"
          name="email"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        {/* Age */}
        <input
          className="form-control mb-3"
          name="age"
          placeholder="Age"
          type="number"
          value={form.age}
          onChange={handleChange}
        />

        {/* Address */}
        <input
          className="form-control mb-3"
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={handleChange}
        />

        {/* Password */}
        <input
          className="form-control mb-3"
          name="password"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {/* Contact Number */}
        <input
          className="form-control mb-3"
          name="contact_number"
          placeholder="Contact Number"
          value={form.contact_number}
          onChange={handleChange}
        />

        {/* Artist Type Dropdown */}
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

        {/* File Uploads */}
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

        {/* Submit Button */}
        <button className="btn btn-success w-100 mt-3" type="submit">
          Sign Up
        </button>

        <p className="text-center mt-3">
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            style={{ color: "blue", cursor: "pointer" }}
          >
            Login here
          </span>
        </p>
      </form>
    </div>
  );
}
