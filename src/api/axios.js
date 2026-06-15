import axios from "axios";

// ============================================================
// Axios Instance — Arusha Health Monitoring System
// Base URL: Laravel API (http://localhost:8000/api)
// ============================================================

const api = axios.create({
    baseURL: "http://localhost:8000/api",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
    timeout: 10000, // 10 seconds timeout
});

// ── REQUEST INTERCEPTOR ──────────────────────────────────────
// Ongeza Bearer token kwa kila request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ── RESPONSE INTERCEPTOR ─────────────────────────────────────
// Handle errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // 401 — Token expired au invalid — rudi login (only if user was logged in)
        if (error.response?.status === 401 && localStorage.getItem("token")) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
        }

        // 403 — Huna ruhusa
        if (error.response?.status === 403) {
            console.error("Access denied:", error.response.data?.message);
        }

        // 404 — Resource haipatikani
        if (error.response?.status === 404) {
            console.error("Resource not found:", error.config?.url);
        }

        // 422 — Validation errors
        if (error.response?.status === 422) {
            console.error("Validation error:", error.response.data?.errors);
        }

        // 500 — Server error
        if (error.response?.status === 500) {
            console.error("Server error:", error.response.data?.message);
        }

        // Network error
        if (!error.response) {
            console.error("Network error — check if Laravel server is running.");
        }

        return Promise.reject(error);
    }
);

export default api;