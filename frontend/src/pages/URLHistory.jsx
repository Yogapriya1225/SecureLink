import { useEffect, useState } from "react";
import {
    Search,
    RefreshCw,
    ScanSearch,
    ExternalLink,
    Trash2,
    AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../api/client";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function URLHistory() {
    const [urls, setUrls] = useState([]);
    const [threats, setThreats] = useState([]);
    const [scans, setScans] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    async function fetchURLs(isRefresh = false) {
        try {
            if (isRefresh) setRefreshing(true);
            setError("");

            const [urlsRes, threatsRes, scansRes] = await Promise.allSettled([
                api.get("/urls", { params: { limit: 100 } }),
                api.get("/threats", { params: { limit: 100 } }),
                api.get("/scans", { params: { limit: 100 } })
            ]);

            if (urlsRes.status === "fulfilled") {
                setUrls(urlsRes.value.data.data || []);
            } else {
                setError(
                    urlsRes.reason?.message || "Unable to load URL history."
                );
            }

            if (threatsRes.status === "fulfilled") {
                setThreats(threatsRes.value.data.data || []);
            }

            if (scansRes.status === "fulfilled") {
                setScans(scansRes.value.data.data || []);
            }
        } catch (err) {
            setError(err.message || "Unable to load URL history.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    useEffect(() => {
        let ignore = false;

        async function loadInitial() {
            try {
                const [urlsRes, threatsRes, scansRes] = await Promise.allSettled([
                    api.get("/urls", { params: { limit: 100 } }),
                    api.get("/threats", { params: { limit: 100 } }),
                    api.get("/scans", { params: { limit: 100 } })
                ]);

                if (ignore) return;

                if (urlsRes.status === "fulfilled") {
                    setUrls(urlsRes.value.data.data || []);
                } else {
                    setError(
                        urlsRes.reason?.message || "Unable to load URL history."
                    );
                }

                if (threatsRes.status === "fulfilled") {
                    setThreats(threatsRes.value.data.data || []);
                }

                if (scansRes.status === "fulfilled") {
                    setScans(scansRes.value.data.data || []);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load URL history.");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadInitial();

        return () => {
            ignore = true;
        };
    }, []);

    async function handleTypeChange(id, submission_type) {
        try {
            setError("");
            const response = await api.put(`/urls/${id}`, { submission_type });
            const updated = response.data.data;
            setUrls((current) =>
                current.map((item) => (item._id === id ? updated : item))
            );
        } catch (err) {
            setError(err.message || "Unable to update submission type.");
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Delete this URL submission and its scan records?")) {
            return;
        }

        try {
            setError("");
            await api.delete(`/urls/${id}`);
            setUrls((current) => current.filter((item) => item._id !== id));
        } catch (err) {
            setError(err.message || "Unable to delete URL submission.");
        }
    }

    const submissionByScan = new Map();
    for (const scan of scans) {
        const subId = scan?.submission_id?._id || scan?.submission_id;
        if (scan?._id && subId) {
            submissionByScan.set(String(scan._id), String(subId));
        }
    }

    const threatBySubmission = new Map();
    const threatByUrl = new Map();
    for (const threat of threats) {
        const scanId = threat?.url_scan_id?._id || threat?.url_scan_id;
        const subId =
            threat?.url_scan_id?.submission_id?._id ||
            threat?.url_scan_id?.submission_id ||
            (scanId ? submissionByScan.get(String(scanId)) : null);
        if (subId && !threatBySubmission.has(String(subId))) {
            threatBySubmission.set(String(subId), threat);
        }
        if (threat?.normalized_url && !threatByUrl.has(threat.normalized_url)) {
            threatByUrl.set(threat.normalized_url, threat);
        }
    }

    const filteredURLs = urls.filter((item) => {
        const matchesSearch = (item.original_url || "")
            .toLowerCase()
            .includes(search.toLowerCase());
        const itemStatus = String(item.status || "pending").toLowerCase();
        const matchesStatus =
            statusFilter === "all" || itemStatus === statusFilter;
        return matchesSearch && matchesStatus;
    });

    if (loading) {
        return <Loader message="Loading URL history..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                        Activity Log
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        URL History
                    </h1>
                    <p className="mt-1 text-sm text-[#9AA69C]">
                        Review previously submitted URLs and inspect their scan outcomes.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => fetchURLs(true)}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-4 py-2.5 text-xs font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                    >
                        <RefreshCw
                            size={15}
                            className={refreshing ? "animate-spin" : undefined}
                        />
                        Refresh
                    </button>

                    <Link
                        to="/app/scan"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#B7F34A] px-4 py-2.5 text-xs font-semibold text-[#080B0A] transition hover:bg-[#C6F865]"
                    >
                        <ScanSearch size={15} />
                        Scan URL
                    </Link>
                </div>
            </div>

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            {/* Search & Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex flex-1 items-center">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                    />
                    <input
                        type="text"
                        placeholder="Search by URL..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {["all", "scanned", "pending", "failed"].map((status) => (
                        <button
                            key={status}
                            type="button"
                            onClick={() => setStatusFilter(status)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                                statusFilter === status
                                    ? "bg-[#B7F34A] text-[#080B0A]"
                                    : "border border-[#1F2A23] bg-[#101512] text-[#9AA69C] hover:text-[#F4F7F2]"
                            }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            {filteredURLs.length > 0 ? (
                <div className="overflow-hidden rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[740px] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                    <th className="px-5 py-3.5 sm:px-6">Submitted URL</th>
                                    <th className="px-4 py-3.5">Source</th>
                                    <th className="px-4 py-3.5">Threat Level</th>
                                    <th className="px-4 py-3.5">Status</th>
                                    <th className="px-4 py-3.5">Submitted Date</th>
                                    <th className="px-5 py-3.5 text-right sm:px-6">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1F2A23] text-sm">
                                {filteredURLs.map((item) => {
                                    const matchedThreat =
                                        threatBySubmission.get(String(item._id)) ||
                                        threatByUrl.get(item.normalized_url);
                                    const dateValue =
                                        item.submitted_at || item.createdAt;

                                    return (
                                        <tr
                                            key={item._id}
                                            className="transition hover:bg-[#18211C]"
                                        >
                                            <td className="max-w-sm px-5 py-4 sm:px-6">
                                                <div className="flex items-center gap-2.5">
                                                    <ExternalLink
                                                        size={14}
                                                        className="shrink-0 text-[#83C94A]"
                                                    />
                                                    <span
                                                        className="truncate font-mono text-xs text-[#F4F7F2]"
                                                        title={item.original_url}
                                                    >
                                                        {item.original_url}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-4 py-4">
                                                <select
                                                    value={item.submission_type || "manual"}
                                                    onChange={(e) =>
                                                        handleTypeChange(item._id, e.target.value)
                                                    }
                                                    aria-label={`Source for ${item.original_url}`}
                                                    className="h-8 rounded-lg border border-[#243129] bg-[#101512] px-2 text-xs uppercase text-[#F4F7F2] focus:border-[#B7F34A] focus:outline-none"
                                                >
                                                    {["manual", "email", "sms", "social", "other"].map((t) => (
                                                        <option key={t} value={t}>
                                                            {t.toUpperCase()}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td className="px-4 py-4">
                                                <ThreatBadge
                                                    level={
                                                        matchedThreat?.threat_level ||
                                                        "Pending"
                                                    }
                                                />
                                            </td>

                                            <td className="px-4 py-4">
                                                <ThreatBadge
                                                    level={item.status || "pending"}
                                                />
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-4 text-xs text-[#9AA69C]">
                                                {dateValue
                                                    ? new Date(
                                                          dateValue
                                                      ).toLocaleDateString()
                                                    : "—"}
                                            </td>

                                            <td className="px-5 py-4 sm:px-6">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        to={`/app/scan-results/${item._id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-3 py-1.5 text-xs font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A]"
                                                    >
                                                        <ScanSearch size={13} />
                                                        View Scan
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(item._id)
                                                        }
                                                        title="Delete submission"
                                                        aria-label="Delete submission"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#1F2A23] bg-[#141B17] px-6 py-14 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#1F2A23] bg-[#101512] text-[#B7F34A]">
                        <ScanSearch size={22} />
                    </div>
                    <h3 className="text-base font-semibold text-[#F4F7F2]">
                        No matching URLs found
                    </h3>
                    <p className="mt-1 max-w-sm text-xs text-[#9AA69C]">
                        Submit a URL or clear your active search filters to view your history.
                    </p>
                    <Link
                        to="/app/scan"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B7F34A] px-5 py-2.5 text-xs font-semibold text-[#080B0A] transition hover:bg-[#C6F865]"
                    >
                        Scan URL
                    </Link>
                </div>
            )}
        </div>
    );
}
