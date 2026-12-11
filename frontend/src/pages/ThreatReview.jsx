import { useEffect, useState } from "react";
import {
    Search,
    ShieldCheck,
    AlertCircle,
    CheckCircle2,
    RefreshCw
} from "lucide-react";

import api from "../api/client";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function ThreatReview() {
    const [threats, setThreats] = useState([]);
    const [search, setSearch] = useState("");
    const [levelFilter, setLevelFilter] = useState("all");
    const [reviewedFilter, setReviewedFilter] = useState("all");
    const [editingThreat, setEditingThreat] = useState(null);
    const [reviewLevel, setReviewLevel] = useState("Low Risk");
    const [reviewNote, setReviewNote] = useState("");
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function fetchThreats() {
        try {
            setError("");
            const params = { limit: 100 };
            if (levelFilter !== "all") params.threat_level = levelFilter;
            if (reviewedFilter !== "all") params.reviewed = reviewedFilter;
            if (search.trim()) params.search = search.trim();

            const response = await api.get("/threats", { params });
            setThreats(response.data.data || []);
        } catch (err) {
            setError(err.message || "Unable to load threat analyses.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let ignore = false;

        async function loadThreats() {
            try {
                const params = { limit: 100 };
                if (levelFilter !== "all") params.threat_level = levelFilter;
                if (reviewedFilter !== "all") params.reviewed = reviewedFilter;
                if (search.trim()) params.search = search.trim();

                const response = await api.get("/threats", { params });
                if (!ignore) {
                    setThreats(response.data.data || []);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load threat analyses.");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadThreats();

        return () => {
            ignore = true;
        };
    }, [levelFilter, reviewedFilter, search]);

    function openReview(item) {
        setEditingThreat(item);
        const validLevels = ["Low Risk", "Medium Risk", "High Risk", "Unknown"];
        setReviewLevel(validLevels.includes(item.threat_level) ? item.threat_level : "Medium Risk");
        setReviewNote(item.review_note || "");
        setError("");
        setSuccess("");
    }

    async function handleReviewSubmit(e) {
        e.preventDefault();
        if (!editingThreat) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await api.patch(`/threats/${editingThreat._id}`, {
                threat_level: reviewLevel,
                review_note: reviewNote.trim()
            });

            const updated = response.data.data;
            setThreats((current) =>
                current.map((item) =>
                    item._id === editingThreat._id ? updated : item
                )
            );
            setEditingThreat(null);
            setSuccess("Threat classification updated successfully.");
        } catch (err) {
            setError(err.message || "Unable to submit threat review.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <Loader message="Loading threat review queue..." />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                        Analyst &amp; Admin Review
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        Threat Review
                    </h1>
                    <p className="mt-1 text-sm text-[#9AA69C]">
                        Inspect automated threat classifications and record analyst verdicts.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchThreats}
                    className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-4 py-2.5 text-xs font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                >
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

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

            {/* Search & Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex flex-1 items-center">
                    <Search
                        size={16}
                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                    />
                    <input
                        type="text"
                        placeholder="Search by normalized URL..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {["all", "Low Risk", "Medium Risk", "High Risk", "Unknown"].map((lvl) => (
                        <button
                            key={lvl}
                            type="button"
                            onClick={() => setLevelFilter(lvl)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                levelFilter === lvl
                                    ? "bg-[#B7F34A] text-[#080B0A]"
                                    : "border border-[#1F2A23] bg-[#101512] text-[#9AA69C] hover:text-[#F4F7F2]"
                            }`}
                        >
                            {lvl === "all" ? "All Levels" : lvl}
                        </button>
                    ))}

                    <select
                        value={reviewedFilter}
                        onChange={(e) => setReviewedFilter(e.target.value)}
                        aria-label="Filter by review status"
                        className="h-8 rounded-lg border border-[#243129] bg-[#101512] px-2.5 text-xs text-[#F4F7F2] focus:border-[#B7F34A] focus:outline-none"
                    >
                        <option value="all">All Review States</option>
                        <option value="false">Unreviewed</option>
                        <option value="true">Reviewed</option>
                    </select>
                </div>
            </div>

            {/* Review Form Card */}
            {editingThreat && (
                <form
                    onSubmit={handleReviewSubmit}
                    className="space-y-4 rounded-2xl border border-[#B7F34A]/30 bg-[#141B17] p-6"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-semibold text-[#F4F7F2]">
                                Review Classification
                            </h2>
                            <p className="mt-0.5 break-all font-mono text-xs text-[#B7F34A]">
                                {editingThreat.normalized_url}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setEditingThreat(null)}
                            className="rounded-lg border border-[#1F2A23] bg-[#101512] px-3 py-1.5 text-xs text-[#9AA69C] hover:text-[#F4F7F2]"
                        >
                            Cancel
                        </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                            <label
                                htmlFor="review-level"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Threat Level
                            </label>
                            <select
                                id="review-level"
                                value={reviewLevel}
                                onChange={(e) => setReviewLevel(e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-3.5 text-sm text-[#F4F7F2] focus:border-[#B7F34A] focus:outline-none"
                            >
                                <option value="Low Risk">Low Risk</option>
                                <option value="Medium Risk">Medium Risk</option>
                                <option value="High Risk">High Risk</option>
                                <option value="Unknown">Unknown</option>
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label
                                htmlFor="review-note"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Analyst Review Note
                            </label>
                            <input
                                id="review-note"
                                type="text"
                                value={reviewNote}
                                onChange={(e) => setReviewNote(e.target.value)}
                                placeholder="Reason for overriding or confirming verdict..."
                                maxLength={1000}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] focus:border-[#B7F34A] focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#B7F34A] px-5 text-xs font-semibold text-[#080B0A] transition hover:bg-[#C6F865] disabled:opacity-60"
                        >
                            <ShieldCheck size={15} />
                            <span>{saving ? "Saving..." : "Save Verdict"}</span>
                        </button>
                    </div>
                </form>
            )}

            {/* Threats Table */}
            <section className="overflow-hidden rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                <th className="px-5 py-3.5 sm:px-6">URL</th>
                                <th className="px-4 py-3.5">Threat Level</th>
                                <th className="px-4 py-3.5">Score</th>
                                <th className="px-4 py-3.5">Review Status</th>
                                <th className="px-5 py-3.5 text-right sm:px-6">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#1F2A23] text-sm">
                            {threats.map((item) => (
                                <tr
                                    key={item._id}
                                    className="transition hover:bg-[#18211C]"
                                >
                                    <td className="max-w-xs px-5 py-4 sm:px-6">
                                        <p
                                            className="truncate font-mono text-xs text-[#F4F7F2]"
                                            title={item.normalized_url}
                                        >
                                            {item.normalized_url}
                                        </p>
                                        {item.review_note && (
                                            <p className="mt-1 truncate text-[11px] text-[#9AA69C]">
                                                Note: {item.review_note}
                                            </p>
                                        )}
                                    </td>

                                    <td className="px-4 py-4">
                                        <ThreatBadge level={item.threat_level} />
                                    </td>

                                    <td className="px-4 py-4 font-semibold tabular-nums text-[#F4F7F2]">
                                        {item.threat_score ?? 0}/100
                                    </td>

                                    <td className="px-4 py-4 text-xs text-[#9AA69C]">
                                        {item.reviewed_at
                                            ? `Reviewed (${new Date(item.reviewed_at).toLocaleDateString()})`
                                            : "Unreviewed"}
                                    </td>

                                    <td className="px-5 py-4 text-right sm:px-6">
                                        <button
                                            type="button"
                                            onClick={() => openReview(item)}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-3 py-1.5 text-xs font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A]"
                                        >
                                            <ShieldCheck size={13} />
                                            Review
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {threats.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-12 text-center text-xs text-[#9AA69C]"
                                    >
                                        No threat analyses found matching your filters.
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
