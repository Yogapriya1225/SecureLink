import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Footer() {
    const { user } = useAuth();

    return (
        <footer className="border-t border-[#1E2822] bg-[#080B0A]">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
                <div className="flex flex-col items-center gap-1.5 sm:items-start">
                    <Link to="/" className="flex items-center gap-2 text-[#F4F7F2]">
                        <ShieldCheck size={20} className="text-[#B7F34A]" />
                        <span className="text-base font-bold tracking-tight">
                            Secure<span className="text-[#B7F34A]">Link</span>
                        </span>
                    </Link>
                    <p className="text-xs text-[#9AA69C]">
                        URL security inspection, phishing detection, and protected short links.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-[#9AA69C]">
                    <Link to="/" className="transition hover:text-[#B7F34A]">
                        Home
                    </Link>
                    {user ? (
                        <>
                            <Link to="/app/dashboard" className="transition hover:text-[#B7F34A]">
                                Dashboard
                            </Link>
                            <Link to="/app/scan" className="transition hover:text-[#B7F34A]">
                                Scan URL
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="transition hover:text-[#B7F34A]">
                                Login
                            </Link>
                            <Link to="/register" className="transition hover:text-[#B7F34A]">
                                Register
                            </Link>
                        </>
                    )}
                </div>

                <span className="text-xs text-[#6E7A70]">
                    © {new Date().getFullYear()} SecureLink. All rights reserved.
                </span>
            </div>
        </footer>
    );
}
