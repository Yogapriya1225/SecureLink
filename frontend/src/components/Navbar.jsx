import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShieldCheck, Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
            setMenuOpen(false);
            navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const navLinkClass = ({ isActive }) =>
        `rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive
                ? "bg-[#141B17] text-[#B7F34A]"
                : "text-[#9AA69C] hover:text-[#F4F7F2]"
        }`;

    return (
        <header className="sticky top-0 z-40 border-b border-[#1E2822] bg-[#080B0A]/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 text-[#F4F7F2] transition hover:opacity-90"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A] shadow-[0_0_18px_rgba(183,243,74,0.12)]">
                        <ShieldCheck size={20} />
                    </div>
                    <span className="text-lg font-bold tracking-tight">
                        Secure<span className="text-[#B7F34A]">Link</span>
                    </span>
                </Link>

                {/* Desktop navigation */}
                <nav className="hidden items-center gap-2 md:flex">
                    <NavLink to="/" end className={navLinkClass}>
                        Home
                    </NavLink>

                    {user ? (
                        <>
                            <Link
                                to="/app/dashboard"
                                className="inline-flex items-center gap-2 rounded-xl border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-4 py-2 text-sm font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A]"
                            >
                                <LayoutDashboard size={16} />
                                Dashboard
                            </Link>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="inline-flex items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-4 py-2 text-sm font-medium text-[#9AA69C] transition hover:border-red-500/40 hover:text-red-400"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login" className={navLinkClass}>
                                Login
                            </NavLink>

                            <Link
                                to="/register"
                                className="ml-1 inline-flex items-center justify-center rounded-xl bg-[#B7F34A] px-4 py-2 text-sm font-semibold text-[#080B0A] shadow-[0_0_24px_rgba(183,243,74,0.18)] transition hover:bg-[#C6F865]"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </nav>

                {/* Mobile toggle */}
                <button
                    type="button"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#1F2A23] bg-[#141B17] text-[#F4F7F2] transition hover:border-[#B7F34A]/40 md:hidden"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Mobile dropdown */}
            {menuOpen && (
                <div className="border-t border-[#1E2822] bg-[#101512] px-4 py-4 md:hidden">
                    <nav className="flex flex-col gap-2">
                        <NavLink
                            to="/"
                            end
                            onClick={() => setMenuOpen(false)}
                            className={navLinkClass}
                        >
                            Home
                        </NavLink>

                        {user ? (
                            <>
                                <Link
                                    to="/app/dashboard"
                                    onClick={() => setMenuOpen(false)}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-4 py-2.5 text-sm font-semibold text-[#B7F34A]"
                                >
                                    <LayoutDashboard size={16} />
                                    Dashboard
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-4 py-2.5 text-left text-sm font-medium text-[#9AA69C] hover:text-red-400"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink
                                    to="/login"
                                    onClick={() => setMenuOpen(false)}
                                    className={navLinkClass}
                                >
                                    Login
                                </NavLink>

                                <Link
                                    to="/register"
                                    onClick={() => setMenuOpen(false)}
                                    className="mt-1 inline-flex items-center justify-center rounded-xl bg-[#B7F34A] px-4 py-2.5 text-sm font-semibold text-[#080B0A]"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
}
