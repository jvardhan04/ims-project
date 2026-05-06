import React from "react";
import { Link } from "react-router-dom";

export default function IncidentCard({ incident }) {
  if (!incident) return null;

  const getBorderColor = () => {
    switch (incident.status) {
      case "OPEN":
        return "#22c55e"; // green
      case "INVESTIGATING":
        return "#f59e0b"; // orange
      case "RESOLVED":
        return "#3b82f6"; // blue
      case "CLOSED":
        return "#ef4444"; // red
      default:
        return "#64748b";
    }
  };

  return (
    <div
      style={{
        background: "#1e293b",
        padding: "16px",
        margin: "12px 0",
        borderRadius: "10px",
        borderLeft: `5px solid ${getBorderColor()}`,
        boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
        transition: "0.3s",
        color: "#e2e8f0",
      }}
      onMouseOver={(e) =>
        (e.currentTarget.style.transform = "scale(1.02)")
      }
      onMouseOut={(e) =>
        (e.currentTarget.style.transform = "scale(1)")
      }
    >
      {/* Title */}
      <h3 style={{ margin: "0 0 10px 0", color: "#38bdf8" }}>
        {incident.component_id}
      </h3>

      {/* Status */}
      <p style={{ margin: "4px 0", fontSize: "14px" }}>
        <strong style={{ color: "#94a3b8" }}>Status:</strong>{" "}
        <span style={{ color: getBorderColor(), fontWeight: "600" }}>
          {incident.status}
        </span>
      </p>

      {/* Time */}
      <p style={{ margin: "4px 0", fontSize: "14px", color: "#94a3b8" }}>
        <strong>Start:</strong>{" "}
        {incident.start_time
          ? new Date(incident.start_time).toLocaleString()
          : "N/A"}
      </p>

      {/* Button */}
      <Link to={`/incident/${incident.id}`}>
        <button
          style={{
            marginTop: "10px",
            background: "linear-gradient(90deg, #0ea5e9, #2563eb)",
            color: "white",
            border: "none",
            padding: "8px 12px",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: "500",
          }}
        >
          View Details
        </button>
      </Link>
    </div>
  );
}