import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
    MousePointerClick,
    Globe,
    Smartphone,
    Monitor,
    ArrowLeft,
    AlertCircle,
    CalendarDays
} from "lucide-react";
import api from "../api/client";
import StatCard from "../components/StatCard";
import Loader from "../components/Loader";

export default function LinkAnalytics() {
    const { id } = useParams();

    const [analytics, setAnalytics] = useState(null);
    const [linkInfo, setLinkInfo] = useState(null);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        async function loadAnalytics() {
            try {
                const params = {};
                if (fromDate) params.from = fromDate;
                if (toDate) params.to = toDate;

                const [analyticsRes, linkRes] = await Promise.allSettled([
                    api.get(`/analytics/${id}`, { params }),
                    api.get(`/short-links/${id}`)
                ]);

                if (ignore) return;

                if (analyticsRes.status === "fulfilled") {
                    setError("");
                    setAnalytics(
                        analyticsRes.value.data.analytics ||
                            analyticsRes.value.data.data ||
                            analyticsRes.value.data
                    );
                } else {
                    setError(
                        analyticsRes.reason?.message ||
                            "Unable to load analytics."
                    );
                }

                if (linkRes.status === "fulfilled") {
                    setLinkInfo(linkRes.value.data.link || null);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load analytics.");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadAnalytics();

        return () => {
            ignore = true;
        };
    }, [id, fromDate, toDate]);

    if (loading) {
        return <Loader message="Loading link analytics..." />;
    }

    const visits = analytics?.recent_visits || analytics?.visits || [];
    const deviceStats = analytics?.device_statistics || [];
    const browserStats = analytics?.browser_statistics || [];

    const totalClicks =
        analytics?.total_visits ??
        analytics?.totalClicks ??
        analytics?.click_count ??
        0;

    const getDeviceCount = (type) => {
        const match = deviceStats.find(
            (d) => String(d._id || "").toLowerCase() === type.toLowerCase()
        );
        if (match) return match.count;
        return visits.filter(
            (v) => String(v.device_type || "").toLowerCase() === type.toLowerCase()
        ).length;
    };

    const desktopVisits =
        analytics?.desktopVisits ?? getDeviceCount("Desktop");
    const mobileVisits =
        analytics?.mobileVisits ?? getDeviceCount("Mobile");

    const uniqueCountries =
        analytics?.totalCountries ??
        new Set(
            visits
                .map((v) => v.country)
                .filter((c) => c && c !== "Unknown")
        ).size;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <Link
                        to="/app/short-links"
                        className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9AA69C] transition hover:text-[#B7F34A]"
                    >
                        <ArrowLeft size={14} />
                        Back to Short Links
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        Link Analytics
                    </h1>
                    <p className="mt-1 text-sm text-[#9AA69C]">
                        {linkInfo?.original_url ? (
                            <span className="font-mono text-xs text-[#B7F34A]">
                                {linkInfo.original_url}
                            </span>
                        ) : (
                            "Review traffic metrics and visitor device distribution."
                        )}
                    </p>
                </div>

                {/* Date filter */}
                <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#1F2A23] bg-[#141B17] p-2.5">
                    <CalendarDays size={15} className="ml-1 text-[#9AA69C]" />
                    <input
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        aria-label="From date"
                        className="h-8 rounded-lg border border-[#243129] bg-[#101512] px-2.5 text-xs text-[#F4F7F2] focus:border-[#B7F34A] focus:outline-none"
                    />
                    <span className="text-xs text-[#9AA69C]">to</span>
                    <input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        aria-label="To date"
                        className="h-8 rounded-lg border border-[#243129] bg-[#101512] px-2.5 text-xs text-[#F4F7F2] focus:border-[#B7F34A] focus:outline-none"
                    />
                    {(fromDate || toDate) && (
                        <button
                            type="button"
                            onClick={() => {
                                setFromDate("");
                                setToDate("");
                            }}
                            className="rounded-lg px-2 py-1 text-xs font-semibold text-[#B7F34A] hover:bg-[#101512]"
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Clicks"
                    value={totalClicks}
                    description="Recorded link visits"
                    icon={MousePointerClick}
                    color="lime"
                />

                <StatCard
                    title="Desktop Visits"
                    value={desktopVisits}
                    description="Desktop browsers"
                    icon={Monitor}
                    color="green"
                />

                <StatCard
                    title="Mobile Visits"
                    value={mobileVisits}
                    description="Mobile devices"
                    icon={Smartphone}
                    color="orange"
                />

                <StatCard
                    title="Countries"
                    value={uniqueCountries}
                    description="Identified regions"
                    icon={Globe}
                    color="lime"
                />
            </div>

            {/* Real Backend Breakdowns */}
            {(deviceStats.length > 0 || browserStats.length > 0) && (
                <div className="grid gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#F4F7F2]">
                            Device Distribution
                        </h2>
                        <div className="mt-4 space-y-3">
                            {deviceStats.map((item) => {
                                const pct =
                                    totalClicks > 0
                                        ? Math.round((item.count / totalClicks) * 100)
                                        : 0;
                                return (
                                    <div key={item._id || "unknown"} className="space-y-1.5">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-medium text-[#F4F7F2]">
                                                {item._id || "Unknown"}
                                            </span>
                                            <span className="tabular-nums text-[#9AA69C]">
                                                {item.count} ({pct}%)
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#101512]">
                                            <div
                                                className="h-full rounded-full bg-[#B7F34A]"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#F4F7F2]">
                            Browser Distribution
                        </h2>
                        <div className="mt-4 space-y-3">
                            {browserStats.map((item) => {
                                const pct =
                                    totalClicks > 0
                                        ? Math.round((item.count / totalClicks) * 100)
                                        : 0;
                                return (
                                    <div key={item._id || "unknown"} className="space-y-1.5">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-medium text-[#F4F7F2]">
                                                {item._id || "Unknown"}
                                            </span>
                                            <span className="tabular-nums text-[#9AA69C]">
                                                {item.count} ({pct}%)
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#101512]">
                                            <div
                                                className="h-full rounded-full bg-[#83C94A]"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Recent Visits Table */}
            <section className="overflow-hidden rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="border-b border-[#1F2A23] px-5 py-4 sm:px-6">
                    <h2 className="text-base font-semibold text-[#F4F7F2]">
                        Recent Visits
                    </h2>
                    <p className="text-xs text-[#9AA69C]">
                        Latest recorded short link redirect events
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                <th className="px-5 py-3.5 sm:px-6">Visit Date</th>
                                <th className="px-4 py-3.5">Device</th>
                                <th className="px-4 py-3.5">Browser</th>
                                <th className="px-4 py-3.5">Country</th>
                                <th className="px-5 py-3.5 sm:px-6">Referrer</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#1F2A23] text-sm">
                            {visits.map((visit, index) => (
                                <tr
                                    key={visit._id || index}
                                    className="transition hover:bg-[#18211C]"
                                >
                                    <td className="whitespace-nowrap px-5 py-4 text-xs text-[#F4F7F2] sm:px-6">
                                        {visit.visited_at
                                            ? new Date(
                                                  visit.visited_at
                                              ).toLocaleString()
                                            : "—"}
                                    </td>
                                    <td className="px-4 py-4 text-xs text-[#9AA69C]">
                                        {visit.device_type || "Unknown"}
                                    </td>
                                    <td className="px-4 py-4 text-xs text-[#9AA69C]">
                                        {visit.browser || "Unknown"}
                                    </td>
                                    <td className="px-4 py-4 text-xs text-[#9AA69C]">
                                        {visit.country || "Unknown"}
                                    </td>
                                    <td className="max-w-xs truncate px-5 py-4 font-mono text-xs text-[#9AA69C] sm:px-6">
                                        {visit.referrer || "Direct"}
                                    </td>
                                </tr>
                            ))}

                            {visits.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-12 text-center text-xs text-[#9AA69C]"
                                    >
                                        No visit records available for this link yet.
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
