
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import api from "../api/client";

const AuthContext = createContext(null);

// Custom hook to access authentication details
export const useAuth = () => {
    return useContext(AuthContext);
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Get the currently logged-in user
    const refreshUser = useCallback(async () => {
        try {
            const response = await api.get("/auth/me");

            if (response.data.success) {
                setUser(response.data.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    // Check login session when the application starts
    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    // Register a new user
    const register = async (userData) => {
        const response = await api.post("/auth/register", userData);

        if (response.data.success) {
            setUser(response.data.user);
        }

        return response.data;
    };

    // Login an existing user
    const login = async (credentials) => {
        const response = await api.post("/auth/login", credentials);

        if (response.data.success) {
            setUser(response.data.user);
        }

        return response.data;
    };

    // Logout the current user
    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } finally {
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
