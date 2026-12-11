import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    Copy,
    Check,
    ExternalLink,
    Link2,
    Trash2,
    BarChart3,
    AlertCircle,
    CheckCircle2,
    Plus
} from "lucide-react";
import api, { shortBase } from "../api/client";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function URLShortener() {
    const [searchParams] = useSearchParams();
    const [submissionId, setSubmissionId] = useState(
        searchParams.get("submissionId") || ""
    );
    const [scannedUrls, setScannedUrls] = useState([]);
    const [url, setUrl] = useState("");
    const [customAlias, setCustomAlias] = useState("");
    const [expiresAt, setExpiresAt] = useState("");
    const [links, setLinks] = useState([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const [loading, setLoading] = useState(false);
    const [copiedId, setCopiedId] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function fetchLinks() {
        try {
            const [linksRes, urlsRes] = await Promise.allSettled([
                api.get("/short-links", { params: { limit: 100 } }),
                api.get("/urls", { params: { status: "scanned", limit: 100 } })
            ]);
            if (linksRes.status === "fulfilled") {
                setLinks(linksRes.value.data.data || []);
            } else {
                setError(
                    linksRes.reason?.message || "Unable to load short links."
                );
            }
            if (urlsRes.status === "fulfilled") {
                const list = urlsRes.value.data.data || [];
                setScannedUrls(list);
                const preselected = searchParams.get("submissionId");
                if (preselected) {
                    const match = list.find((u) => u._id === preselected);
                    if (match) setUrl(match.original_url);
                }
            }
        } catch (err) {
            setError(err.message || "Unable to load short links.");
        } finally {
            setInitialLoading(false);
        }
    }

    useEffect(() => {
        let ignore = false;

        async function loadLinks() {
            try {
                const [linksRes, urlsRes] = await Promise.allSettled([
                    api.get("/short-links", { params: { limit: 100 } }),
                    api.get("/urls", { params: { status: "scanned", limit: 100 } })
                ]);
                if (ignore) return;
                if (linksRes.status === "fulfilled") {
                    setLinks(linksRes.value.data.data || []);
                } else {
                    setError(
                        linksRes.reason?.message || "Unable to load short links."
                    );
                }
                if (urlsRes.status === "fulfilled") {
                    const list = urlsRes.value.data.data || [];
                    setScannedUrls(list);
                    const preselected = searchParams.get("submissionId");
                    if (preselected) {
                        const match = list.find((u) => u._id === preselected);
                        if (match) setUrl(match.original_url);
                    }
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load short links.");
                }
            } finally {
                if (!ignore) {
                    setInitialLoading(false);
                }
            }
        }

        loadLinks();

        return () => {
            ignore = true;
        };
    }, [searchParams]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        let targetSubmissionId = submissionId.trim();

        if (!targetSubmissionId) {
            try {
                const parsed = new URL(url);
                if (!["http:", "https:"].includes(parsed.protocol)) {
                    setError("Only HTTP and HTTPS URLs are allowed.");
                    return;
                }
            } catch {
                setError("Please enter a valid URL or select a scanned submission.");
                return;
            }
        }

        try {
            setLoading(true);

            // Backend requires a scanned, non-malicious submission_id.
            if (!targetSubmissionId) {
                const subRes = await api.post("/urls", {
                    url: url.trim(),
                    submission_type: "manual"
                });
                const createdSub = subRes.data.data;
                const scanRes = await api.post(`/scans/${createdSub._id}`);
                if (["High Risk", "Malicious"].includes(scanRes.data.analysis?.threat_level)) {
                    throw new Error(
                        "This URL was classified as High Risk and cannot be shortened."
                    );
                }
                targetSubmissionId = createdSub._id;
            }

            let isoExpiry;
            if (expiresAt) {
                isoExpiry = new Date(`${expiresAt}T23:59:59Z`).toISOString();
            }

            await api.post("/short-links", {
                submission_id: targetSubmissionId,
                ...(customAlias.trim() && { custom_alias: customAlias.trim() }),
                ...(isoExpiry && { expires_at: isoExpiry })
            });

            setUrl("");
            setSubmissionId("");
            setCustomAlias("");
            setExpiresAt("");
            setSuccess("Short link created successfully.");
            await fetchLinks();
        } catch (err) {
            setError(err.message || "Unable to create short link.");
        } finally {
            setLoading(false);
        }
    }

    async function handleToggleActive(link) {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/short-links/${link._id}`, {
                is_active: !link.is_active
            });

            setLinks((current) =>
                current.map((item) =>
                    item._id === link._id
                        ? { ...item, is_active: !item.is_active }
                        : item
                )
            );
            setSuccess(
                `Short link ${!link.is_active ? "activated" : "paused"} successfully.`
            );
        } catch (err) {
            setError(err.message || "Unable to update short link status.");
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this link?")) {
            return;
        }

        try {
            setError("");
            setSuccess("");
            await api.delete(`/short-links/${id}`);
            setLinks((current) => current.filter((link) => link._id !== id));
            setSuccess("Short link deleted successfully.");
        } catch (err) {
            setError(err.message || "Unable to delete short link.");
        }
    }

    async function copyLink(id, code) {
        const shortUrl = `${shortBase}/s/${code}`;

        try {
            await navigator.clipboard.writeText(shortUrl);
            setCopiedId(id);
            setSuccess("Short link copied to clipboard.");
            setTimeout(() => setCopiedId(""), 2000);
        } catch {
            setError("Unable to copy the link.");
        }
    }

    if (initialLoading) {
        return <Loader message="Loading short links..." />;
    }

    return (
        <div className="space-y-6">
            <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                    Link Management
                </span>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                    URL Shortener
                </h1>
                <p className="mt-1 text-sm text-[#9AA69C]">
                    Create trackable short links, control active status, and inspect visit analytics.
                </p>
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

            {/* Create Short Link Card */}
            <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 sm:p-7">
                <div className="mb-5 flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]">
                        <Link2 size={20} />
                    </div>
                    <div>
                        <h2 className="text-base font-semibold text-[#F4F7F2]">
                            Create a Short Link
                        </h2>
                        <p className="text-xs text-[#9AA69C]">
                            Generate a compact link with optional custom alias and expiration date.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {scannedUrls.length > 0 && (
                        <div>
                            <label
                                htmlFor="shortener-scanned-select"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Pick a Scanned URL (Optional)
                            </label>
                            <select
                                id="shortener-scanned-select"
                                value={submissionId}
                                onChange={(e) => {
                                    const id = e.target.value;
                                    setSubmissionId(id);
                                    const found = scannedUrls.find((item) => item._id === id);
                                    if (found) setUrl(found.original_url);
                                }}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-3.5 text-sm text-[#F4F7F2] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            >
                                <option value="">
                                    -- Or enter a new URL below (auto-scans before shortening) --
                                </option>
                                {scannedUrls.map((item) => (
                                    <option key={item._id} value={item._id}>
                                        {item.original_url}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="grid gap-4 lg:grid-cols-12">
                        <div className="lg:col-span-6">
                            <label
                                htmlFor="shortener-url"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Original URL
                            </label>
                            <input
                                id="shortener-url"
                                type="url"
                                placeholder="https://example.com/long-destination"
                                value={url}
                                onChange={(e) => {
                                    setUrl(e.target.value);
                                    setSubmissionId("");
                                }}
                                required={!submissionId}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-4 font-mono text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>

                        <div className="lg:col-span-3">
                            <label
                                htmlFor="shortener-alias"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Custom Alias (Optional)
                            </label>
                            <input
                                id="shortener-alias"
                                type="text"
                                placeholder="my-link-2026"
                                value={customAlias}
                                onChange={(e) => setCustomAlias(e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-4 font-mono text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>

                        <div className="lg:col-span-3">
                            <label
                                htmlFor="shortener-expiry"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Expires At (Optional)
                            </label>
                            <input
                                id="shortener-expiry"
                                type="date"
                                value={expiresAt}
                                onChange={(e) => setExpiresAt(e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-4 text-sm text-[#F4F7F2] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-1">
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B7F34A] px-6 text-sm font-semibold text-[#080B0A] shadow-[0_0_20px_rgba(183,243,74,0.14)] transition hover:bg-[#C6F865] disabled:opacity-60"
                        >
                            <Plus size={16} />
                            <span>
                                {loading ? "Creating..." : "Generate Short Link"}
                            </span>
                        </button>
                    </div>
                </form>
            </div>

            {/* Links Table */}
            <section className="overflow-hidden rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="flex items-center justify-between border-b border-[#1F2A23] px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-base font-semibold text-[#F4F7F2]">
                            Your Short Links
                        </h2>
                        <p className="text-xs text-[#9AA69C]">
                            Manage generated URLs and inspect click analytics
                        </p>
                    </div>
                    <span className="rounded-full border border-[#1F2A23] bg-[#101512] px-3 py-1 text-xs font-semibold text-[#9AA69C]">
                        {links.length} total
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                <th className="px-5 py-3.5 sm:px-6">Original URL</th>
                                <th className="px-4 py-3.5">Short Link</th>
                                <th className="px-4 py-3.5">Clicks</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right sm:px-6">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#1F2A23] text-sm">
                            {links.map((link) => {
                                const shortUrl = link.short_code
                                    ? `${shortBase}/s/${link.short_code}`
                                    : "";

                                return (
                                    <tr
                                        key={link._id}
                                        className="transition hover:bg-[#18211C]"
                                    >
                                        <td className="max-w-xs px-5 py-4 sm:px-6">
                                            <p
                                                className="truncate font-mono text-xs text-[#F4F7F2]"
                                                title={link.original_url}
                                            >
                                                {link.original_url}
                                            </p>
                                            {link.expires_at && (
                                                <span className="mt-1 block text-[11px] text-[#9AA69C]">
                                                    Expires{" "}
                                                    {new Date(
                                                        link.expires_at
                                                    ).toLocaleDateString()}
                                                </span>
                                            )}
                                        </td>

                                        <td className="max-w-xs px-4 py-4">
                                            {shortUrl ? (
                                                <span className="inline-block max-w-[230px] truncate rounded-lg border border-[#1F2A23] bg-[#101512] px-2.5 py-1 font-mono text-xs text-[#B7F34A]">
                                                    {shortUrl}
                                                </span>
                                            ) : (
                                                <span className="text-xs text-[#9AA69C]">
                                                    Not available
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-4 font-semibold tabular-nums text-[#F4F7F2]">
                                            {link.click_count ?? 0}
                                        </td>

                                        <td className="px-4 py-4">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleActive(link)}
                                                title="Toggle active status"
                                            >
                                                <ThreatBadge
                                                    level={
                                                        link.is_active === false
                                                            ? "Inactive"
                                                            : "Active"
                                                    }
                                                />
                                            </button>
                                        </td>

                                        <td className="px-5 py-4 sm:px-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        copyLink(
                                                            link._id,
                                                            link.short_code
                                                        )
                                                    }
                                                    disabled={!link.short_code}
                                                    title="Copy short link"
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A] disabled:opacity-40"
                                                >
                                                    {copiedId === link._id ? (
                                                        <Check
                                                            size={14}
                                                            className="text-[#B7F34A]"
                                                        />
                                                    ) : (
                                                        <Copy size={14} />
                                                    )}
                                                </button>

                                                {shortUrl && (
                                                    <a
                                                        href={shortUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Open short link"
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] transition hover:border-[#B7F34A]/40 hover:text-[#F4F7F2]"
                                                    >
                                                        <ExternalLink size={14} />
                                                    </a>
                                                )}

                                                <Link
                                                    to={`/app/analytics/${link._id}`}
                                                    title="View link analytics"
                                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-2.5 text-xs font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A]"
                                                >
                                                    <BarChart3 size={13} />
                                                    <span>Analytics</span>
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(link._id)
                                                    }
                                                    title="Delete link"
                                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {links.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-12 text-center text-xs text-[#9AA69C]"
                                    >
                                        No short links created yet. Create your first short link above.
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
