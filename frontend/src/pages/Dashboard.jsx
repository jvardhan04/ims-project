import React, { useEffect, useState } from "react";
import { getIncidents } from "../api/client";
import IncidentCard from "../components/IncidentCard";
import Loader from "../components/Loader";

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      const res = await getIncidents();
      setData(res.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to load incidents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "auto",
        padding: "20px",
        color: "#e2e8f0",
      }}
    >
      {/* Title */}
      <h1
        style={{
          fontSize: "22px",
          marginBottom: "20px",
          color: "#38bdf8",
          letterSpacing: "0.5px",
        }}
      >
        Active Incidents
      </h1>

      {/* LOADING */}
      {loading && <Loader />}

      {/* ERROR */}
      {error && (
        <p
          style={{
            color: "#ef4444",
            background: "rgba(239,68,68,0.1)",
            padding: "10px",
            borderRadius: "6px",
          }}
        >
          {error}
        </p>
      )}

      {/* EMPTY */}
      {!loading && data.length === 0 && (
        <p style={{ color: "#94a3b8" }}>
          No active incidents 🚀
        </p>
      )}

      {/* DATA */}
      <div style={{ marginTop: "10px" }}>
        {data.map((item) => (
          <IncidentCard key={item.id} incident={item} />
        ))}
      </div>
    </div>
  );
}