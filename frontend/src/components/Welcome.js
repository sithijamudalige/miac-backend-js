// src/components/Welcome.js
import React from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light"
    >
      <div className="text-center p-5 border rounded-4 shadow bg-white">
        <h1 className="mb-4">🏠 Guest House Management System</h1>
        <p className="text-secondary mb-5">Welcome! Please log in or create an account to continue.</p>

        <div className="d-flex gap-3 justify-content-center">
          <button
            className="btn btn-primary px-4"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
          <button
            className="btn btn-success px-4"
            onClick={() => navigate("/signup")}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
