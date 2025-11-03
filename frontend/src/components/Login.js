// src/components/Login.js
import React, { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("user", JSON.stringify(res.data.user));
      alert("Login successful!");
      navigate("/dashboard"); // we’ll create Dashboard later
    } catch (err) {
      console.error(err);
      alert("Invalid email or password!");
    }
  };

  return (
    <div className="container mt-5">
      <h2 className="text-center mb-4">Login</h2>
      <form className="col-md-4 mx-auto" onSubmit={handleSubmit}>
        <input
          className="form-control mb-3"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="form-control mb-3"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn btn-primary w-100" type="submit">
          Login
        </button>
        <p className="text-center mt-3">
          Don’t have an account?{" "}
          <span
            onClick={() => navigate("/signup")}
            style={{ color: "blue", cursor: "pointer" }}
          >
            Sign up here
          </span>
        </p>
        <p className="text-center mt-3">
          Frogot Password?{" "}
          <span
            onClick={() => navigate("/frogot-password")}
            style={{ color: "blue", cursor: "pointer" }}
          >
            Click here
          </span>
        </p>
      </form>
    </div>
  );
}
