import React from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <>
      {/* Animation */}
      <style>
        {`
          @keyframes iconPulse {
            0% {
              transform: scale(1);
              filter: drop-shadow(0 0 0px #22d3ee);
            }
            50% {
              transform: scale(1.08);
              filter: drop-shadow(0 0 8px #22d3ee);
            }
            100% {
              transform: scale(1);
              filter: drop-shadow(0 0 0px #22d3ee);
            }
          }
        `}
      </style>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "14px 28px",
          background: "linear-gradient(90deg, #0f172a, #0ea5e9, #1e293b)",
          color: "white",
          boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Logo */}
        <h2
          style={{
            margin: 0,
            fontSize: "20px",
            fontWeight: "700",
            letterSpacing: "1px",
            color: "#22d3ee",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          {/* SVG Icon */}
          <span
            style={{
              display: "flex",
              alignItems: "center",
              animation: "iconPulse 2.2s ease-in-out infinite",
            }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2L3 6V12C3 17 6.5 21.74 12 23C17.5 21.74 21 17 21 12V6L12 2Z"
                stroke="#22d3ee"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M9 12L11 14L15 10"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          IMS System
        </h2>

        {/* Links */}
        <div style={{ display: "flex", gap: "20px" }}>
          <Link
            to="/"
            style={{
              textDecoration: "none",
              color: "white",
              fontSize: "15px",
              fontWeight: "500",
              padding: "8px 14px",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.08)",
              transition: "0.3s",
              border: "1px solid rgba(34, 211, 238, 0.2)",
            }}
            onMouseOver={(e) =>
              (e.target.style.background = "rgba(34,211,238,0.25)")
            }
            onMouseOut={(e) =>
              (e.target.style.background = "rgba(255,255,255,0.08)")
            }
          >
            Dashboard
          </Link>
        </div>
      </div>
    </>
  );
}