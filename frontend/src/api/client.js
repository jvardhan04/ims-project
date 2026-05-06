import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  }
});

// Optional: Debug interceptor (VERY USEFUL)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API ERROR:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const getIncidents = () => API.get("/work-items");

export const getIncident = (id) =>
  API.get(`/work-items/${id}`);

export const getSignals = (componentId) =>
  API.get(`/signals/${componentId}`);

export const submitRCA = (id, data) =>
  API.post(`/rca/${id}`, data);