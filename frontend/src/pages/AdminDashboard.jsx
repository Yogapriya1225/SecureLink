import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Users,
    Link2,
    ShieldAlert,
    Activity,
    MousePointerClick,
    ArrowRight,
    AlertCircle
} from "lucide-react";

import api from "../api/client";
import StatCard from "../components/StatCard";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function AdminDashboard() {
    const [stats, setStats] = useState({});
    const [flaggedThreats, setFlaggedThreats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchAdminData() {
            try {
                const [statsRes, threatsRes] = await Promise.allSettled([
                    api.get("/admin/stats"),
                    api.get("/admin/suspicious-urls")
                ]);

                if (statsRes.status === "fulfilled") {
                    setStats(
                        statsRes.value.data.statistics ||
                            statsRes.value.data.stats ||
                            statsRes.value.data.data ||
                            statsRes.value.data ||
                            {}
                    );
                } else {
                    setError(
                        statsRes.reason?.message ||
                            "Unable to load admin statistics."
                    );
                }

                if (threatsRes.status === "fulfilled") {
                    setFlaggedThreats(threatsRes.value.data.threats || []);
                }
            } catch (err) {
                setError(err.message || "Unable to load admin statistics.");
            } finally {
                setLoading(false);
            }
        }

        fetchAdminData();
    }, []);

    if (loading) {
        return <Loader message="Loading admin dashboard..." />;
    }

    return (
        <div className="space-y-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                        Administration
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        Admin Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-[#9AA69C]">
                        Monitor platform-wide user activity, URL scans, and flagged threats.
                    </p>
                </div>

                <Link
                    to="/app/users"
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#B7F34A] px-5 py-2.5 text-sm font-semibold text-[#080B0A] shadow-[0_0_25px_rgba(183,243,74,0.16)] transition hover:bg-[#C6F865]"
                >
                    <Users size={16} />
                    Manage Users
                    <ArrowRight size={15} />
                </Link>
            </div>

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            {/* Primary Statistics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers ?? 0}
                    description="Registered accounts"
                    icon={Users}
                    color="lime"
                />

                <StatCard
                    title="Total URLs"
                    value={stats.totalSubmissions ?? 0}
                    description="Submitted URLs"
                    icon={Link2}
                    color="green"
                />

                <StatCard
                    title="Flagged URLs"
                    value={stats.suspiciousURLs ?? stats.suspiciousUrls ?? 0}
                    description="Suspicious & malicious"
                    icon={ShieldAlert}
                    color="orange"
                />

                <StatCard
                    title="Total Scans"
                    value={stats.totalScans ?? 0}
                    description="Completed inspections"
                    icon={Activity}
                    color="red"
                />
            </div>

            {/* Secondary Link Metrics */}
            <div className="grid gap-4 sm:grid-cols-2">
                <StatCard
                    title="Total Short Links"
                    value={stats.totalShortLinks ?? 0}
                    description="Active and archived short links across platform"
                    icon={Link2}
                    color="lime"
                />

                <StatCard
                    title="Total Link Visits"
                    value={stats.totalVisits ?? 0}
                    description="Recorded redirects across all short links"
                    icon={MousePointerClick}
                    color="green"
                />
            </div>

            {/* Flagged Threats Table */}
            <section className="overflow-hidden rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="flex items-center justify-between border-b border-[#1F2A23] px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-base font-semibold text-[#F4F7F2]">
                            Suspicious &amp; Malicious Detections
                        </h2>
                        <p className="text-xs text-[#9AA69C]">
                            Recent URLs flagged across the platform
                        </p>
                    </div>
                    <span className="rounded-full border border-[#1F2A23] bg-[#101512] px-3 py-1 text-xs font-semibold text-[#9AA69C]">
                        {flaggedThreats.length} flagged
                    </span>
                </div>

                {flaggedThreats.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                    <th className="px-5 py-3.5 sm:px-6">Flagged URL</th>
                                    <th className="px-4 py-3.5">Submitted By</th>
                                    <th className="px-4 py-3.5">Threat Level</th>
                                    <th className="px-4 py-3.5">Score</th>
                                    <th className="px-5 py-3.5 sm:px-6">Detected</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#1F2A23] text-sm">
                                {flaggedThreats.slice(0, 10).map((item) => {
                                    const submission =
                                        item.url_scan_id?.submission_id;
                                    const submitter = submission?.user_id;

                                    return (
                                        <tr
                                            key={item._id}
                                            className="transition hover:bg-[#18211C]"
                                        >
                                            <td className="max-w-xs px-5 py-4 sm:px-6">
                                                <p
                                                    className="truncate font-mono text-xs text-[#F4F7F2]"
                                                    title={submission?.original_url}
                                                >
                                                    {submission?.original_url ||
                                                        "URL unavailable"}
                                                </p>
                                            </td>

                                            <td className="px-4 py-4 text-xs text-[#9AA69C]">
                                                {submitter?.name ||
                                                    submitter?.email ||
                                                    "—"}
                                            </td>

                                            <td className="px-4 py-4">
                                                <ThreatBadge
                                                    level={item.threat_level}
                                                />
                                            </td>

                                            <td className="px-4 py-4 font-semibold tabular-nums text-[#F4F7F2]">
                                                {item.threat_score ?? 0}/100
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-xs text-[#9AA69C] sm:px-6">
                                                {item.createdAt
                                                    ? new Date(
                                                          item.createdAt
                                                      ).toLocaleDateString()
                                                    : "—"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="px-6 py-12 text-center text-xs text-[#9AA69C]">
                        No suspicious or malicious URLs detected on the platform yet.
                    </div>
                )}
            </section>
        </div>
    );
}
