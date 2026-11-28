import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.DEV ? undefined : import.meta.env.VITE_API_BASE_URL,
  timeout: 90000,
});

const sharedPaths = new Set([
  "/api/districts",
  "/api/map/districts",
  "/api/map/geojson",
]);
const sharedRequests = new Map();

async function request(path, signal) {
  const { data } = await api.get(path, { signal });
  if (!data || typeof data !== "object") {
    throw new Error("The configured KAWASAN API did not return JSON.");
  }
  return data;
}

export function getResource(path, signal) {
  if (!sharedPaths.has(path)) {
    return request(path, signal);
  }

  const existingRequest = sharedRequests.get(path);
  if (existingRequest) return existingRequest;

  // Shared requests can outlive any one component that uses them.
  const pendingRequest = request(path).catch((error) => {
    sharedRequests.delete(path);
    throw error;
  });
  sharedRequests.set(path, pendingRequest);
  return pendingRequest;
}

export default api;
