import axios from "axios";

const TOKEN_KEY = "securelink_token";

export const getStoredToken = () => {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
};

export const setStoredToken = (token) => {
    try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        else localStorage.removeItem(TOKEN_KEY);
    } catch {
        // Ignore storage errors in restricted environments
    }
};

export const clearStoredToken = () => setStoredToken(null);

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
    headers: {
        "Content-Type": "application/json"
    }
});

// Attach Bearer JWT token and let FormData set its own multipart boundary.
api.interceptors.request.use((config) => {
    const token = getStoredToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    }
    return config;
});

// Handle API errors in one place
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const data = error.response?.data;
        const firstDetail = Array.isArray(data?.errors) && data.errors[0]?.message
            ? data.errors[0].message
            : null;
        const message =
            firstDetail ||
            data?.message ||
            data?.error ||
            error.message ||
            "Request failed. Please try again.";

        return Promise.reject(new Error(message));
    }
);

// Base URL used for generated short links
export const shortBase =
    import.meta.env.VITE_SHORT_URL_BASE || "http://localhost:3000";

export default api;