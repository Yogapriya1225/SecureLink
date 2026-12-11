
import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import PublicLayout from "../layouts/PublicLayout";
import AppLayout from "../layouts/AppLayout";

// Route protection
import ProtectedRoute from "../components/ProtectedRoute";
import RoleRoute from "../components/RoleRoute";

// Public pages
import Home from "../pages/Home";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";

// User pages
import Dashboard from "../pages/Dashboard";
import Profile from "../pages/Profile";
import URLSubmission from "../pages/URLSubmission";
import URLHistory from "../pages/URLHistory";
import URLScanResults from "../pages/URLScanResults";
import URLShortener from "../pages/URLShortener";
import LinkAnalytics from "../pages/LinkAnalytics";
import SecurityReports from "../pages/SecurityReports";

// Analyst and Admin pages
import ThreatReview from "../pages/ThreatReview";
import AdminDashboard from "../pages/AdminDashboard";
import UserManagement from "../pages/UserManagement";

export default function AppRoutes() {
    return (
        <Routes>

            {/* PUBLIC ROUTES */}
            <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Route>

            {/* PROTECTED ROUTES */}
            <Route element={<ProtectedRoute />}>
                <Route path="/app" element={<AppLayout />}>

                    {/* USER AND AUTHENTICATED DASHBOARD ROUTES */}
                    <Route
                        index
                        element={<Navigate to="dashboard" replace />}
                    />

                    <Route
                        path="dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="profile"
                        element={<Profile />}
                    />

                    <Route
                        path="scan"
                        element={<URLSubmission />}
                    />

                    <Route
                        path="history"
                        element={<URLHistory />}
                    />

                    <Route
                        path="scan-results/:id"
                        element={<URLScanResults />}
                    />

                    <Route
                        path="short-links"
                        element={<URLShortener />}
                    />

                    <Route
                        path="analytics/:id"
                        element={<LinkAnalytics />}
                    />

                    <Route
                        path="reports"
                        element={<SecurityReports />}
                    />

                    {/* ANALYST AND ADMIN ROUTES */}
                    <Route element={<RoleRoute allowedRoles={["analyst", "admin"]} />}>
                        <Route
                            path="threat-review"
                            element={<ThreatReview />}
                        />
                    </Route>

                    {/* ADMIN ONLY ROUTES */}
                    <Route element={<RoleRoute allowedRoles={["admin"]} />}>
                        <Route
                            path="admin"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="users"
                            element={<UserManagement />}
                        />
                    </Route>

                </Route>
            </Route>

            {/* UNKNOWN ROUTES */}
            <Route path="*" element={<NotFound />} />

        </Routes>
    );
}
