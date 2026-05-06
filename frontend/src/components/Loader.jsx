import React from "react";

export default function Loader() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 0",
        color: "#0ea5e9",
      }}
    >
      {/* Spinner */}
      <div
        style={{
          width: "45px",
          height: "45px",
          border: "4px solid rgba(14,165,233,0.2)",
          borderTop: "4px solid #0ea5e9",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
        }}
      />

      {/* Text */}
      <p
        style={{
          marginTop: "12px",
          fontSize: "14px",
          color: "#64748b",
          letterSpacing: "0.5px",
        }}
      >
        Loading...
      </p>

      {/* Animation */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}