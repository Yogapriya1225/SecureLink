
import {
    useEffect,
    useState,
    useCallback
} from "react";

import api, {
    getStoredToken,
    setStoredToken,
    clearStoredToken
} from "../api/client";
import { AuthContext } from "./useAuth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

    // Get the currently logged-in user
    const refreshUser = useCallback(async () => {
        const token = getStoredToken();
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            const response = await api.get("/auth/me");

            if (response.data.success) {
                setUser(response.data.user);
            } else {
                clearStoredToken();
                setUser(null);
            }
        } catch {
            clearStoredToken();
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    // Check login session when the application starts
    useEffect(() => {
        const token = getStoredToken();
        if (!token) return;

        let ignore = false;
        api.get("/auth/me")
            .then((response) => {
                if (ignore) return;
                if (response.data.success) {
                    setUser(response.data.user);
                } else {
                    clearStoredToken();
                    setUser(null);
                }
            })
            .catch(() => {
                if (ignore) return;
                clearStoredToken();
                setUser(null);
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        return () => {
            ignore = true;
        };
    }, []);

    // Register a new user
    const register = async (userData) => {
        const response = await api.post("/auth/register", userData);

        if (response.data.success) {
            if (response.data.token) setStoredToken(response.data.token);
            setUser(response.data.user);
        }

        return response.data;
    };

    // Login an existing user
    const login = async (credentials) => {
        const response = await api.post("/auth/login", credentials);

        if (response.data.success) {
            if (response.data.token) setStoredToken(response.data.token);
            setUser(response.data.user);
        }

        return response.data;
    };

    // Logout the current user
    const logout = async () => {
        try {
            if (getStoredToken()) {
                await api.post("/auth/logout");
            }
        } finally {
            clearStoredToken();
            setUser(null);
        }
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        refreshUser
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
