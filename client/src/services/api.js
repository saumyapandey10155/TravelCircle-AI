
import axios from "axios";

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the login token to API requests.
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("travelcircle_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Allow the browser to set the multipart boundary for file uploads.
    if (config.data instanceof FormData) {
      config.headers.delete?.("Content-Type");
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;
