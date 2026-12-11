import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Menu, ScanSearch } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { useAuth } from "../context/useAuth";

function getPageMeta(pathname) {
    if (pathname.startsWith("/app/dashboard")) {
        return {
            title: "Dashboard",
            subtitle: "Real-time URL security overview and recent submissions"
        };
    }
    if (pathname.startsWith("/app/scan-results")) {
        return {
            title: "Scan Results",
            subtitle: "Detailed threat scoring and indicator analysis"
        };
    }
    if (pathname.startsWith("/app/scan")) {
        return {
            title: "URL Submission",
            subtitle: "Submit a URL for automated phishing and threat detection"
        };
    }
    if (pathname.startsWith("/app/history")) {
        return {
            title: "URL History",
            subtitle: "Review and manage your submitted URLs"
        };
    }
    if (pathname.startsWith("/app/short-links")) {
        return {
            title: "URL Shortener",
            subtitle: "Create, share, and track protected short links"
        };
    }
    if (pathname.startsWith("/app/analytics")) {
        return {
            title: "Link Analytics",
            subtitle: "Inspect visit metrics, device types, and browser traffic"
        };
    }
    if (pathname.startsWith("/app/reports")) {
        return {
            title: "Security Reports",
            subtitle: "Generate and download PDF threat analysis reports"
        };
    }
    if (pathname.startsWith("/app/profile")) {
        return {
            title: "User Profile",
            subtitle: "Manage your account information and workspace details"
        };
    }
    if (pathname.startsWith("/app/threat-review")) {
        return {
            title: "Threat Review",
            subtitle: "Review automated threat scores and record analyst verdicts"
        };
    }
    if (pathname.startsWith("/app/admin")) {
        return {
            title: "Admin Dashboard",
            subtitle: "Platform-wide security metrics and suspicious URL monitoring"
        };
    }
    if (pathname.startsWith("/app/users")) {
        return {
            title: "User Management",
            subtitle: "Manage user roles and account activation status"
        };
    }
    return {
        title: "SecureLink Workspace",
        subtitle: "URL Security & Phishing Detection Platform"
    };
}

export default function AppLayout() {
    const { user } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    const pageMeta = getPageMeta(location.pathname);

    return (
        <div className="flex min-h-screen bg-[#080B0A] text-[#F4F7F2]">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Mobile drawer sidebar */}
            <div
                className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 lg:hidden ${
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <Sidebar onCloseMobile={() => setSidebarOpen(false)} />
            </div>

            {/* Desktop sticky sidebar */}
            <div className="hidden lg:block lg:shrink-0">
                <div className="sticky top-0 h-screen">
                    <Sidebar
                        collapsed={sidebarCollapsed}
                        onToggleCollapse={() =>
                            setSidebarCollapsed((prev) => !prev)
                        }
                    />
                </div>
            </div>

            {/* Main workspace */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#1F2A23] bg-[#101512]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#1F2A23] bg-[#141B17] text-[#F4F7F2] transition hover:border-[#B7F34A]/40 lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu size={18} />
                        </button>

                        <div className="min-w-0">
                            <h2 className="truncate text-base font-semibold text-[#F4F7F2] sm:text-lg">
                                {pageMeta.title}
                            </h2>
                            <p className="hidden truncate text-xs text-[#9AA69C] sm:block">
                                {pageMeta.subtitle}
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                        <Link
                            to="/app/scan"
                            className="hidden items-center gap-2 rounded-xl bg-[#B7F34A] px-3.5 py-2 text-xs font-semibold text-[#080B0A] shadow-[0_0_20px_rgba(183,243,74,0.14)] transition hover:bg-[#C6F865] sm:inline-flex"
                        >
                            <ScanSearch size={15} />
                            Scan URL
                        </Link>

                        <Link
                            to="/app/profile"
                            className="flex items-center gap-2.5 rounded-xl border border-[#1F2A23] bg-[#141B17] py-1.5 pl-1.5 pr-3 transition hover:border-[#B7F34A]/35"
                        >
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#B7F34A]/15 text-xs font-bold text-[#B7F34A]">
                                {(user?.name || "U").charAt(0).toUpperCase()}
                            </div>
                            <div className="hidden text-left sm:block">
                                <p className="max-w-[130px] truncate text-xs font-semibold text-[#F4F7F2]">
                                    {user?.name || "User"}
                                </p>
                                <p className="text-[11px] capitalize text-[#9AA69C]">
                                    {user?.role || "user"}
                                </p>
                            </div>
                        </Link>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
