import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    UserRound,
    Mail,
    LockKeyhole,
    UserPlus,
    Eye,
    EyeOff,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../context/useAuth";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (!/[a-z]/i.test(formData.password) || !/\d/.test(formData.password)) {
            setError("Password needs at least one letter and one number.");
            return;
        }

        if (formData.password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);
            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password
            });
            navigate("/app/dashboard");
        } catch (err) {
            setError(err.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-[calc(100vh-8.5rem)] items-center justify-center px-4 py-12 sm:px-6">
            <div className="w-full max-w-md rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 shadow-2xl shadow-black/50 sm:p-8">
                <div className="mb-6 flex flex-col items-center text-center">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A] shadow-[0_0_24px_rgba(183,243,74,0.12)]">
                        <ShieldCheck size={24} />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2]">
                        Create your account
                    </h1>
                    <p className="mt-1.5 text-sm text-[#9AA69C]">
                        Join SecureLink to analyze URLs and protect your links
                    </p>
                </div>

                {error && (
                    <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="register-name"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                        >
                            Full Name
                        </label>
                        <div className="relative flex items-center">
                            <UserRound
                                size={17}
                                className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                            />
                            <input
                                id="register-name"
                                type="text"
                                name="name"
                                autoComplete="name"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="register-email"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                        >
                            Email Address
                        </label>
                        <div className="relative flex items-center">
                            <Mail
                                size={17}
                                className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                            />
                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="register-password"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                        >
                            Password
                        </label>
                        <div className="relative flex items-center">
                            <LockKeyhole
                                size={17}
                                className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                            />
                            <input
                                id="register-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                autoComplete="new-password"
                                placeholder="Minimum 8 characters"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-11 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 text-[#9AA69C] transition hover:text-[#F4F7F2]"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="register-confirm"
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                        >
                            Confirm Password
                        </label>
                        <div className="relative flex items-center">
                            <LockKeyhole
                                size={17}
                                className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                            />
                            <input
                                id="register-confirm"
                                type={showPassword ? "text" : "password"}
                                autoComplete="new-password"
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B7F34A] px-4 text-sm font-semibold text-[#080B0A] shadow-[0_0_25px_rgba(183,243,74,0.16)] transition hover:bg-[#C6F865] disabled:opacity-60"
                    >
                        <span>{loading ? "Creating account..." : "Create Account"}</span>
                        {!loading && <UserPlus size={17} />}
                    </button>
                </form>

                <p className="mt-6 border-t border-[#1F2A23] pt-5 text-center text-sm text-[#9AA69C]">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-[#B7F34A] transition hover:underline"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}
