import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",

    // Allows the browser to send and receive authentication cookies
    withCredentials: true,

    headers: {
        "Content-Type": "application/json"
    }
});

// Handle API errors in one place
api.interceptors.response.use(
    response => response,

    error => {
        const message =
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "Request failed. Please try again.";

        return Promise.reject(new Error(message));
    }
);

// Base URL used for generated short links
export const shortBase =
    import.meta.env.VITE_SHORT_URL_BASE || "http://localhost:5000";

export default api;