import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getIncident, getSignals } from "../api/client";
import Loader from "../components/Loader";

export default function IncidentDetails() {
  const { id } = useParams();

  const [incident, setIncident] = useState(null);
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getIncident(id);
        setIncident(res.data);

        const sig = await getSignals(res.data.component_id);
        setSignals(sig.data);

        setError(null);
      } catch (err) {
        console.error(err);
        setError("Failed to load incident details");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  if (loading) return <Loader />;

  if (error)
    return (
      <p style={{ color: "#ef4444", textAlign: "center" }}>
        {error}
      </p>
    );

  if (!incident)
    return (
      <p style={{ color: "#94a3b8", textAlign: "center" }}>
        No data found
      </p>
    );

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "auto",
        padding: "24px",
        color: "#e2e8f0",
      }}
    >
      {/* Title */}
      <h2
        style={{
          color: "#38bdf8",
          marginBottom: "18px",
          letterSpacing: "0.5px",
        }}
      >
        Incident Details
      </h2>

      {/* Info Card */}
      <div
        style={{
          background: "linear-gradient(135deg, #1e293b, #0f172a)",
          padding: "18px",
          borderRadius: "12px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
          marginBottom: "18px",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <p>
          <b style={{ color: "#94a3b8" }}>Component:</b>{" "}
          {incident.component_id}
        </p>

        <p>
          <b style={{ color: "#94a3b8" }}>Status:</b>{" "}
          <span
            style={{
              padding: "3px 10px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "700",
              background:
                incident.status === "OPEN"
                  ? "rgba(239,68,68,0.15)"
                  : incident.status === "RESOLVED"
                  ? "rgba(34,197,94,0.15)"
                  : "rgba(245,158,11,0.15)",
              color:
                incident.status === "OPEN"
                  ? "#ef4444"
                  : incident.status === "RESOLVED"
                  ? "#22c55e"
                  : "#f59e0b",
            }}
          >
            {incident.status}
          </span>
        </p>

        <p>
          <b style={{ color: "#94a3b8" }}>Start Time:</b>{" "}
          {incident.start_time
            ? new Date(incident.start_time).toLocaleString()
            : "N/A"}
        </p>
      </div>

      {/* RCA Button */}
      <Link to={`/rca/${incident.id}`}>
        <button
          style={{
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
            color: "white",
            background: "linear-gradient(90deg, #0ea5e9, #2563eb)",
            marginBottom: "22px",
            boxShadow: "0 6px 14px rgba(37,99,235,0.3)",
          }}
        >
          Submit RCA
        </button>
      </Link>
      <Link to="/">
  <button
    style={{
      padding: "10px 16px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600",
      color: "white",
      background: "linear-gradient(90deg, #64748b, #334155)",
      marginBottom: "22px",
      marginLeft: "10px",
      boxShadow: "0 6px 14px rgba(0,0,0,0.25)",
    }}
  >
    Back to Dashboard
  </button>
</Link>

      {/* Signals */}
      <h3
        style={{
          color: "#a78bfa",
          marginTop: "20px",
          marginBottom: "12px",
        }}
      >
        Signals
      </h3>

      {signals.length === 0 ? (
        <p style={{ color: "#94a3b8" }}>No signals found</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {signals.map((s, i) => (
            <div
              key={i}
              style={{
                background: "#0f172a",
                padding: "14px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.06)",
                borderLeft:
                  s.severity === "P1"
                    ? "4px solid #ef4444"
                    : s.severity === "P2"
                    ? "4px solid #f59e0b"
                    : "4px solid #14b8a6",
                transition: "0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "translateY(-2px)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(0px)")
              }
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <b
                  style={{
                    color:
                      s.severity === "P1"
                        ? "#ef4444"
                        : s.severity === "P2"
                        ? "#f59e0b"
                        : "#22c55e",
                  }}
                >
                  {s.severity}
                </b>

                <span style={{ color: "#64748b", fontSize: "12px" }}>
                  Signal
                </span>
              </div>

              <p
                style={{
                  marginTop: "8px",
                  marginBottom: 0,
                  color: "#cbd5e1",
                }}
              >
                {s.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}