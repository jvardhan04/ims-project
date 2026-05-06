import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { submitRCA } from "../api/client";
import { Link } from "react-router-dom";

export default function RCAForm() {
  const { id } = useParams();
  const nav = useNavigate();

  const [form, setForm] = useState({
    root_cause: "",
    fix: "",
    prevention: "",
  });

  const submit = async () => {
    try {
      const payload = {
        root_cause: form.root_cause,
        fix: form.fix,
        prevention: form.prevention,
        end_time: new Date().toISOString(),
      };

      await submitRCA(id, payload);

      alert("✅ RCA Submitted & Incident Closed");
      nav("/");
    } catch (err) {
      console.error(err);
      alert("❌ Failed to submit RCA enter all fields and try again");
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        overflow: "hidden",
        padding: "20px",
      }}
    >
      {/* Card */}
      <div
        style={{
          width: "100%",
          maxWidth: "520px",
          background: "rgba(30,41,59,0.95)",
          border: "1px solid rgba(148,163,184,0.2)",
          borderRadius: "14px",
          padding: "26px",
          boxShadow: "0 10px 35px rgba(0,0,0,0.45)",
        }}
      >
        {/* Header */}
        <h2
          style={{
            color: "#38bdf8",
            marginBottom: "22px",
            textAlign: "center",
            letterSpacing: "0.5px",
          }}
        >
          RCA Analysis
        </h2>

        {/* Root Cause */}
        <div style={{ marginBottom: "14px" }}>
          <label style={{ color: "#94a3b8", fontSize: "13px" }}>
            Root Cause
          </label>
          <textarea
            rows="3"
            placeholder="Describe root cause..."
            onChange={(e) =>
              setForm({ ...form, root_cause: e.target.value })
            }
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid rgba(148,163,184,0.3)",
              background: "#0f172a",
              color: "white",
              outline: "none",
              resize: "none",
            }}
          />
        </div>

        {/* Fix */}
        <div style={{ marginBottom: "14px" }}>
          <label style={{ color: "#94a3b8", fontSize: "13px" }}>
            Fix Applied
          </label>
          <textarea
            rows="3"
            placeholder="Describe fix..."
            onChange={(e) =>
              setForm({ ...form, fix: e.target.value })
            }
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid rgba(148,163,184,0.3)",
              background: "#0f172a",
              color: "white",
              outline: "none",
              resize: "none",
            }}
          />
        </div>

        {/* Prevention */}
        <div style={{ marginBottom: "18px" }}>
          <label style={{ color: "#94a3b8", fontSize: "13px" }}>
            Prevention Plan
          </label>
          <textarea
            rows="3"
            placeholder="How to prevent this issue..."
            onChange={(e) =>
              setForm({ ...form, prevention: e.target.value })
            }
            style={{
              width: "100%",
              marginTop: "6px",
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid rgba(148,163,184,0.3)",
              background: "#0f172a",
              color: "white",
              outline: "none",
              resize: "none",
            }}
          />
        </div>

        {/* Button */}
        <button
          onClick={submit}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
            color: "white",
            background: "linear-gradient(90deg, #0ea5e9, #2563eb)",
            boxShadow: "0 6px 15px rgba(14,165,233,0.3)",
            transition: "0.3s",
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.opacity = "0.85")
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.opacity = "1")
          }
        >
          Submit RCA & Close Incident
        </button>
        <Link to={`/incident/${id}`}>
  <button
    style={{
      width: "100%",
      marginTop: "10px",
      padding: "10px",
      borderRadius: "8px",
      border: "1px solid rgba(255,255,255,0.15)",
      cursor: "pointer",
      fontWeight: "600",
      color: "#e2e8f0",
      background: "rgba(148,163,184,0.15)",
      transition: "0.3s",
    }}
    onMouseOver={(e) =>
      (e.currentTarget.style.background = "rgba(148,163,184,0.25)")
    }
    onMouseOut={(e) =>
      (e.currentTarget.style.background = "rgba(148,163,184,0.15)")
    }
  >
    Back to Incident Details
  </button>
</Link>
      </div>
    </div>
  );
}