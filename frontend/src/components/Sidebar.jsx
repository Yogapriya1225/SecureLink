import { Link, NavLink, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    LayoutDashboard,
    ScanSearch,
    History,
    Link2,
    FileText,
    UserRound,
    Users,
    Shield,
    LogOut,
    ChevronLeft,
    ChevronRight,
    X
} from "lucide-react";

import { useAuth } from "../context/useAuth";

export default function Sidebar({
    collapsed = false,
    onToggleCollapse,
    onCloseMobile
}) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const workspaceLinks = [
        {
            name: "Dashboard",
            path: "/app/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Scan URL",
            path: "/app/scan",
            icon: ScanSearch
        },
        {
            name: "URL History",
            path: "/app/history",
            icon: History
        },
        {
            name: "Short Links",
            path: "/app/short-links",
            icon: Link2
        },
        {
            name: "Security Reports",
            path: "/app/reports",
            icon: FileText
        },
        {
            name: "Profile",
            path: "/app/profile",
            icon: UserRound
        }
    ];

    const analystLinks = [
        {
            name: "Threat Review",
            path: "/app/threat-review",
            icon: ShieldCheck
        }
    ];

    const adminLinks = [
        {
            name: "Admin Dashboard",
            path: "/app/admin",
            icon: Shield
        },
        {
            name: "User Management",
            path: "/app/users",
            icon: Users
        }
    ];

    const handleLogout = async () => {
        try {
            await logout();
            onCloseMobile?.();
            navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const renderNavLink = (item) => {
        const Icon = item.icon;

        return (
            <NavLink
                key={item.path}
                to={item.path}
                onClick={() => onCloseMobile?.()}
                title={collapsed ? item.name : undefined}
                className={({ isActive }) =>
                    `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                        collapsed ? "justify-center" : ""
                    } ${
                        isActive
                            ? "border border-[#B7F34A]/25 bg-[#B7F34A]/12 text-[#B7F34A] shadow-[0_0_20px_rgba(183,243,74,0.06)]"
                            : "border border-transparent text-[#9AA69C] hover:bg-[#141B17] hover:text-[#F4F7F2]"
                    }`
                }
            >
                {({ isActive }) => (
                    <>
                        {isActive && !collapsed && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#B7F34A]" />
                        )}
                        <Icon
                            size={18}
                            className={`shrink-0 ${
                                isActive
                                    ? "text-[#B7F34A]"
                                    : "text-[#9AA69C] group-hover:text-[#F4F7F2]"
                            }`}
                        />
                        {!collapsed && <span className="truncate">{item.name}</span>}
                    </>
                )}
            </NavLink>
        );
    };

    return (
        <aside
            className={`flex h-full flex-col border-r border-[#1F2A23] bg-[#101512] transition-all duration-200 ${
                collapsed ? "w-20" : "w-64"
            }`}
        >
            {/* Brand Header */}
            <div
                className={`flex h-16 shrink-0 items-center border-b border-[#1F2A23] px-4 ${
                    collapsed ? "justify-center" : "justify-between"
                }`}
            >
                <Link
                    to="/app/dashboard"
                    onClick={() => onCloseMobile?.()}
                    className="flex items-center gap-2.5 overflow-hidden"
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]">
                        <ShieldCheck size={20} />
                    </div>
                    {!collapsed && (
                        <span className="truncate text-lg font-bold tracking-tight text-[#F4F7F2]">
                            Secure<span className="text-[#B7F34A]">Link</span>
                        </span>
                    )}
                </Link>

                {/* Desktop collapse button */}
                {onToggleCollapse && !collapsed && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#141B17] text-[#9AA69C] transition hover:border-[#B7F34A]/40 hover:text-[#F4F7F2] lg:inline-flex"
                        aria-label="Collapse sidebar"
                        title="Collapse sidebar"
                    >
                        <ChevronLeft size={16} />
                    </button>
                )}

                {/* Mobile close button */}
                {onCloseMobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#141B17] text-[#9AA69C] hover:text-[#F4F7F2] lg:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {collapsed && onToggleCollapse && (
                <div className="hidden justify-center border-b border-[#1F2A23] py-2 lg:flex">
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#141B17] text-[#9AA69C] transition hover:border-[#B7F34A]/40 hover:text-[#F4F7F2]"
                        aria-label="Expand sidebar"
                        title="Expand sidebar"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-5">
                {!collapsed && (
                    <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#6E7A70]">
                        Workspace
                    </p>
                )}

                <nav className="space-y-1.5">
                    {workspaceLinks.map(renderNavLink)}
                </nav>

                {(user?.role === "analyst" || user?.role === "admin") && (
                    <div className="mt-7">
                        {!collapsed ? (
                            <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#6E7A70]">
                                Security Review
                            </p>
                        ) : (
                            <div className="my-4 border-t border-[#1F2A23]" />
                        )}

                        <nav className="space-y-1.5">
                            {analystLinks.map(renderNavLink)}
                        </nav>
                    </div>
                )}

                {user?.role === "admin" && (
                    <div className="mt-7">
                        {!collapsed ? (
                            <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#6E7A70]">
                                Administration
                            </p>
                        ) : (
                            <div className="my-4 border-t border-[#1F2A23]" />
                        )}

                        <nav className="space-y-1.5">
                            {adminLinks.map(renderNavLink)}
                        </nav>
                    </div>
                )}
            </div>

            {/* Bottom User Profile & Logout */}
            <div className="shrink-0 border-t border-[#1F2A23] p-3">
                <Link
                    to="/app/profile"
                    onClick={() => onCloseMobile?.()}
                    className={`mb-2.5 flex items-center gap-3 rounded-xl border border-[#1F2A23] bg-[#141B17] p-2.5 transition hover:border-[#B7F34A]/30 ${
                        collapsed ? "justify-center" : ""
                    }`}
                    title={collapsed ? user?.name || "Profile" : undefined}
                >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B7F34A]/15 text-sm font-bold text-[#B7F34A]">
                        {(user?.name || "U").charAt(0).toUpperCase()}
                    </div>

                    {!collapsed && (
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#F4F7F2]">
                                {user?.name || "User"}
                            </p>
                            <p className="truncate text-xs capitalize text-[#9AA69C]">
                                {user?.role || "user"}
                            </p>
                        </div>
                    )}
                </Link>

                <button
                    type="button"
                    onClick={handleLogout}
                    title={collapsed ? "Logout" : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-xl border border-[#1F2A23] bg-[#141B17] px-3 py-2.5 text-sm font-medium text-[#9AA69C] transition hover:border-red-500/35 hover:bg-red-500/10 hover:text-red-400 ${
                        collapsed ? "justify-center" : ""
                    }`}
                >
                    <LogOut size={17} className="shrink-0" />
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    );
}
