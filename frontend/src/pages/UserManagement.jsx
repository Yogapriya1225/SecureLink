import { useEffect, useState } from "react";
import {
    Search,
    ShieldCheck,
    UserPlus,
    AlertCircle,
    CheckCircle2
} from "lucide-react";

import api from "../api/client";
import { useAuth } from "../context/useAuth";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function UserManagement() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [showCreateAnalyst, setShowCreateAnalyst] = useState(false);
    const [analystForm, setAnalystForm] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [creating, setCreating] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function fetchUsers() {
        try {
            const response = await api.get("/admin/users", {
                params: { limit: 100 }
            });
            setUsers(response.data.data || []);
        } catch (err) {
            setError(err.message || "Unable to load users.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let ignore = false;

        async function loadUsers() {
            try {
                const response = await api.get("/admin/users", {
                    params: { limit: 100 }
                });
                if (!ignore) {
                    setUsers(response.data.data || []);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load users.");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadUsers();

        return () => {
            ignore = true;
        };
    }, []);

    async function updateRole(id, role) {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/admin/users/${id}`, { role });

            setSuccess("User role updated successfully.");
            await fetchUsers();
        } catch (err) {
            setError(err.message || "Unable to update user role.");
        }
    }

    async function toggleStatus(user) {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/admin/users/${user._id}`, {
                is_active: !user.is_active
            });

            setSuccess("User status updated successfully.");
            await fetchUsers();
        } catch (err) {
            setError(err.message || "Unable to update user status.");
        }
    }

    async function handleCreateAnalyst(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            setCreating(true);
            await api.post("/admin/analysts", {
                name: analystForm.name.trim(),
                email: analystForm.email.trim(),
                password: analystForm.password
            });
            setAnalystForm({ name: "", email: "", password: "" });
            setShowCreateAnalyst(false);
            setSuccess("Analyst account created successfully.");
            await fetchUsers();
        } catch (err) {
            setError(err.message || "Unable to create analyst.");
        } finally {
            setCreating(false);
        }
    }

    const filteredUsers = users.filter((user) => {
        const matchesSearch = `${user.name} ${user.email}`
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchesRole =
            roleFilter === "all" || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    if (loading) {
        return <Loader message="Loading users..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                        Administration
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        User Management
                    </h1>
                    <p className="mt-1 text-sm text-[#9AA69C]">
                        Manage SecureLink user accounts, role permissions, and active status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setShowCreateAnalyst((prev) => !prev)}
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#B7F34A] px-5 py-2.5 text-sm font-semibold text-[#080B0A] shadow-[0_0_25px_rgba(183,243,74,0.16)] transition hover:bg-[#C6F865]"
                >
                    <UserPlus size={16} />
                    {showCreateAnalyst ? "Close Form" : "Create Analyst"}
                </button>
            </div>

            {showCreateAnalyst && (
                <form
                    onSubmit={handleCreateAnalyst}
                    className="space-y-4 rounded-2xl border border-[#B7F34A]/25 bg-[#141B17] p-6"
                >
                    <h2 className="text-base font-semibold text-[#F4F7F2]">
                        Create Analyst Account
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={analystForm.name}
                            onChange={(e) =>
                                setAnalystForm({ ...analystForm, name: e.target.value })
                            }
                            required
                            className="h-11 rounded-xl border border-[#243129] bg-[#101512] px-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] focus:border-[#B7F34A] focus:outline-none"
                        />
                        <input
                            type="email"
                            placeholder="analyst@example.com"
                            value={analystForm.email}
                            onChange={(e) =>
                                setAnalystForm({ ...analystForm, email: e.target.value })
                            }
                            required
                            className="h-11 rounded-xl border border-[#243129] bg-[#101512] px-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] focus:border-[#B7F34A] focus:outline-none"
                        />
                        <input
                            type="password"
                            placeholder="Password (8+ chars, letter + number)"
                            value={analystForm.password}
                            onChange={(e) =>
                                setAnalystForm({ ...analystForm, password: e.target.value })
                            }
                            required
                            className="h-11 rounded-xl border border-[#243129] bg-[#101512] px-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] focus:border-[#B7F34A] focus:outline-none"
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={creating}
                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#B7F34A] px-5 text-xs font-semibold text-[#080B0A] transition hover:bg-[#C6F865] disabled:opacity-60"
                        >
                            <UserPlus size={15} />
                            <span>{creating ? "Creating..." : "Create Analyst"}</span>
                        </button>
                    </div>
                </form>
            )}

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#83C94A]/30 bg-[#83C94A]/10 px-4 py-3 text-sm text-[#B7F34A]">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            {/* Search & Role Filter */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex flex-1 items-center">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                    />
                    <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {["all", "user", "analyst", "admin"].map((role) => (
                        <button
                            key={role}
                            type="button"
                            onClick={() => setRoleFilter(role)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                                roleFilter === role
                                    ? "bg-[#B7F34A] text-[#080B0A]"
                                    : "border border-[#1F2A23] bg-[#101512] text-[#9AA69C] hover:text-[#F4F7F2]"
                            }`}
                        >
                            {role}
                        </button>
                    ))}
                </div>
            </div>

            {/* Users Table */}
            <section className="overflow-hidden rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                <th className="px-5 py-3.5 sm:px-6">User</th>
                                <th className="px-4 py-3.5">Email</th>
                                <th className="px-4 py-3.5">Role</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right sm:px-6">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#1F2A23] text-sm">
                            {filteredUsers.map((user) => {
                                const isSelf = String(user._id) === String(currentUser?._id);

                                return (
                                <tr
                                    key={user._id}
                                    className="transition hover:bg-[#18211C]"
                                >
                                    <td className="px-5 py-4 sm:px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B7F34A]/15 text-xs font-bold text-[#B7F34A]">
                                                {(user.name || "U")
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                            <span className="font-medium text-[#F4F7F2]">
                                                {user.name}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-4 py-4 text-xs text-[#9AA69C]">
                                        {user.email}
                                    </td>

                                    <td className="px-4 py-4">
                                        <select
                                            value={user.role}
                                            disabled={isSelf}
                                            onChange={(e) =>
                                                updateRole(
                                                    user._id,
                                                    e.target.value
                                                )
                                            }
                                            aria-label={`Role for ${user.name}`}
                                            className="h-9 rounded-lg border border-[#243129] bg-[#101512] px-3 text-xs font-medium text-[#F4F7F2] transition focus:border-[#B7F34A] focus:outline-none disabled:opacity-50"
                                        >
                                            <option value="user">User</option>
                                            <option value="analyst">Analyst</option>
                                            <option value="admin">Admin</option>
                                        </select>
                                    </td>

                                    <td className="px-4 py-4">
                                        <ThreatBadge
                                            level={
                                                user.is_active
                                                    ? "Active"
                                                    : "Inactive"
                                            }
                                        />
                                    </td>

                                    <td className="px-5 py-4 text-right sm:px-6">
                                        <button
                                            type="button"
                                            disabled={isSelf}
                                            onClick={() => toggleStatus(user)}
                                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                                                user.is_active
                                                    ? "border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                                                    : "border-[#83C94A]/30 bg-[#83C94A]/10 text-[#B7F34A] hover:bg-[#83C94A]/20"
                                            }`}
                                        >
                                            <ShieldCheck size={14} />
                                            {user.is_active
                                                ? "Deactivate"
                                                : "Activate"}
                                        </button>
                                    </td>
                                </tr>
                                );
                            })}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-12 text-center text-xs text-[#9AA69C]"
                                    >
                                        No users found matching your criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
