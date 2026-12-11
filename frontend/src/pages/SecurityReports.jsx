import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    FileText,
    Plus,
    Trash2,
    Download,
    Eye,
    Pencil,
    X,
    AlertCircle,
    CheckCircle2
} from "lucide-react";
import api from "../api/client";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function SecurityReports() {
    const [searchParams] = useSearchParams();

    const [reports, setReports] = useState([]);
    const [threats, setThreats] = useState([]);
    const [title, setTitle] = useState("");
    const [reportType, setReportType] = useState("detailed");
    const [threatId, setThreatId] = useState(searchParams.get("threatId") || "");
    const [selectedReport, setSelectedReport] = useState(null);
    const [editingId, setEditingId] = useState("");
    const [editTitle, setEditTitle] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [downloadingId, setDownloadingId] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function fetchReportsAndThreats() {
        try {
            const [reportsRes, threatsRes] = await Promise.allSettled([
                api.get("/reports", { params: { limit: 100 } }),
                api.get("/threats", { params: { limit: 100 } })
            ]);

            if (reportsRes.status === "fulfilled") {
                setReports(reportsRes.value.data.data || []);
            } else {
                setError(
                    reportsRes.reason?.message || "Unable to load reports."
                );
            }

            if (threatsRes.status === "fulfilled") {
                setThreats(threatsRes.value.data.data || []);
            }
        } catch (err) {
            setError(err.message || "Unable to load reports.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        let ignore = false;

        async function loadReportsAndThreats() {
            try {
                const [reportsRes, threatsRes] = await Promise.allSettled([
                    api.get("/reports", { params: { limit: 100 } }),
                    api.get("/threats", { params: { limit: 100 } })
                ]);

                if (ignore) return;

                if (reportsRes.status === "fulfilled") {
                    setReports(reportsRes.value.data.data || []);
                } else {
                    setError(
                        reportsRes.reason?.message || "Unable to load reports."
                    );
                }

                if (threatsRes.status === "fulfilled") {
                    setThreats(threatsRes.value.data.data || []);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load reports.");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadReportsAndThreats();

        return () => {
            ignore = true;
        };
    }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            setSubmitting(true);

            await api.post("/reports", {
                threat_analysis_id: threatId.trim(),
                report_title: title.trim(),
                report_type: reportType
            });

            setTitle("");
            setReportType("detailed");
            setThreatId("");
            setSuccess("Security report created successfully.");

            await fetchReportsAndThreats();
        } catch (err) {
            setError(err.message || "Unable to create report.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleRename(id) {
        if (!editTitle.trim()) return;
        try {
            setError("");
            setSuccess("");
            const response = await api.patch(`/reports/${id}`, {
                report_title: editTitle.trim()
            });
            const updated = response.data.data;
            setReports((current) =>
                current.map((r) => (r._id === id ? updated : r))
            );
            setEditingId("");
            setEditTitle("");
            setSuccess("Report renamed successfully.");
        } catch (err) {
            setError(err.message || "Unable to rename report.");
        }
    }

    async function handleDownload(report) {
        try {
            setError("");
            setDownloadingId(report._id);
            const response = await api.get(`/reports/${report._id}/download`, {
                responseType: "blob"
            });

            const blob = new Blob([response.data], { type: "application/pdf" });
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `securelink-report-${report._id}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(downloadUrl);
        } catch (err) {
            setError(err.message || "Unable to download PDF report.");
        } finally {
            setDownloadingId("");
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Delete this report?")) return;

        try {
            setError("");
            setSuccess("");
            await api.delete(`/reports/${id}`);

            setReports((current) =>
                current.filter((report) => report._id !== id)
            );
            if (selectedReport?._id === id) {
                setSelectedReport(null);
            }

            setSuccess("Report deleted successfully.");
        } catch (err) {
            setError(err.message || "Unable to delete report.");
        }
    }

    function parseReportContent(raw) {
        if (!raw) return null;
        if (typeof raw === "object") return raw;
        try {
            return JSON.parse(raw);
        } catch {
            return { notes: raw };
        }
    }

    if (loading) {
        return <Loader message="Loading security reports..." />;
    }

    return (
        <div className="space-y-6">
            <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                    Documentation
                </span>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                    Security Reports
                </h1>
                <p className="mt-1 text-sm text-[#9AA69C]">
                    Generate structured threat reports and export them as PDF files.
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

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Create Report Form */}
                <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 lg:col-span-5">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]">
                            <FileText size={19} />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-[#F4F7F2]">
                                Create Report
                            </h2>
                            <p className="text-xs text-[#9AA69C]">
                                Link a scanned threat evaluation to generate a report.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="report-title"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Report Title
                            </label>
                            <input
                                id="report-title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Phishing Investigation Summary"
                                required
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>

                        {threats.length > 0 && (
                            <div>
                                <label
                                    htmlFor="report-threat-select"
                                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                                >
                                    Select Scanned Threat
                                </label>
                                <select
                                    id="report-threat-select"
                                    value={threatId}
                                    onChange={(e) => setThreatId(e.target.value)}
                                    className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-3.5 text-sm text-[#F4F7F2] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                                >
                                    <option value="">
                                        -- Choose a scanned URL threat --
                                    </option>
                                    {threats.map((item) => {
                                        const url =
                                            item.normalized_url ||
                                            item.url_scan_id?.submission_id
                                                ?.original_url ||
                                            item._id;
                                        return (
                                            <option key={item._id} value={item._id}>
                                                [{item.threat_level} {item.threat_score}/100] {url}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="report-threat-id"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Threat Analysis ID
                            </label>
                            <input
                                id="report-threat-id"
                                value={threatId}
                                onChange={(e) => setThreatId(e.target.value)}
                                placeholder="Paste threat analysis ID"
                                required
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-4 font-mono text-xs text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="report-type"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Report Type
                            </label>
                            <select
                                id="report-type"
                                value={reportType}
                                onChange={(e) => setReportType(e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-3.5 text-sm text-[#F4F7F2] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            >
                                <option value="detailed">Detailed (includes all indicators)</option>
                                <option value="summary">Summary</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B7F34A] px-5 text-sm font-semibold text-[#080B0A] shadow-[0_0_20px_rgba(183,243,74,0.14)] transition hover:bg-[#C6F865] disabled:opacity-60"
                        >
                            <Plus size={16} />
                            <span>
                                {submitting ? "Creating..." : "Create Report"}
                            </span>
                        </button>
                    </form>
                </div>

                {/* Reports List */}
                <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] lg:col-span-7">
                    <div className="flex items-center justify-between border-b border-[#1F2A23] px-5 py-4 sm:px-6">
                        <div>
                            <h2 className="text-base font-semibold text-[#F4F7F2]">
                                Generated Reports
                            </h2>
                            <p className="text-xs text-[#9AA69C]">
                                View details or download PDF copies
                            </p>
                        </div>
                        <span className="rounded-full border border-[#1F2A23] bg-[#101512] px-3 py-1 text-xs font-semibold text-[#9AA69C]">
                            {reports.length} reports
                        </span>
                    </div>

                    {reports.length > 0 ? (
                        <div className="divide-y divide-[#1F2A23]">
                            {reports.map((report) => {
                                const linkedThreat =
                                    typeof report.threat_analysis_id === "object"
                                        ? report.threat_analysis_id
                                        : threats.find((t) => t._id === report.threat_analysis_id);
                                const threatLevel = linkedThreat?.threat_level;
                                return (
                                    <div
                                        key={report._id}
                                        className="flex flex-col gap-4 px-5 py-4 transition hover:bg-[#18211C] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                    >
                                        <div className="flex min-w-0 items-start gap-3.5">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1F2A23] bg-[#101512] text-[#B7F34A]">
                                                <FileText size={18} />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                {editingId === report._id ? (
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <input
                                                            value={editTitle}
                                                            onChange={(e) => setEditTitle(e.target.value)}
                                                            className="h-8 rounded-lg border border-[#243129] bg-[#101512] px-2.5 text-xs text-[#F4F7F2] focus:border-[#B7F34A] focus:outline-none"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRename(report._id)}
                                                            className="rounded-lg bg-[#B7F34A] px-2.5 py-1 text-xs font-semibold text-[#080B0A]"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setEditingId("");
                                                                setEditTitle("");
                                                            }}
                                                            className="rounded-lg border border-[#1F2A23] px-2.5 py-1 text-xs text-[#9AA69C]"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="truncate text-sm font-semibold text-[#F4F7F2]">
                                                            {report.report_title}
                                                        </h3>
                                                        {threatLevel && (
                                                            <ThreatBadge
                                                                level={threatLevel}
                                                            />
                                                        )}
                                                        {report.report_type && (
                                                            <span className="rounded bg-[#101512] px-2 py-0.5 font-mono text-[10px] uppercase text-[#9AA69C]">
                                                                {report.report_type}
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                                <p className="mt-1 text-xs text-[#9AA69C]">
                                                    Generated{" "}
                                                    {report.generated_at
                                                        ? new Date(
                                                              report.generated_at
                                                          ).toLocaleString()
                                                        : "Date unavailable"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(report._id);
                                                    setEditTitle(report.report_title);
                                                }}
                                                title="Rename report"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                                            >
                                                <Pencil size={13} />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedReport({
                                                        ...report,
                                                        threat_analysis_id: linkedThreat || report.threat_analysis_id
                                                    })
                                                }
                                                title="Preview report"
                                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#1F2A23] bg-[#101512] px-3 text-xs font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                                            >
                                                <Eye size={13} />
                                                View
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDownload(report)
                                                }
                                                disabled={
                                                    downloadingId === report._id
                                                }
                                                title="Download PDF"
                                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-3 text-xs font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A] disabled:opacity-50"
                                            >
                                                <Download size={13} />
                                                {downloadingId === report._id
                                                    ? "PDF..."
                                                    : "PDF"}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(report._id)
                                                }
                                                title="Delete report"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="px-6 py-14 text-center text-xs text-[#9AA69C]">
                            No security reports created yet. Select a scanned threat on the left to generate your first PDF report.
                        </div>
                    )}
                </div>
            </div>

            {/* Report Preview Modal */}
            {selectedReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-xl rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 shadow-2xl">
                        <div className="flex items-start justify-between gap-4 border-b border-[#1F2A23] pb-4">
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#B7F34A]">
                                    Report Preview
                                </span>
                                <h3 className="mt-1 text-lg font-bold text-[#F4F7F2]">
                                    {selectedReport.report_title}
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedReport(null)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#1F2A23] bg-[#101512] text-[#9AA69C] hover:text-[#F4F7F2]"
                                aria-label="Close modal"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {(() => {
                            const analysis =
                                typeof selectedReport.threat_analysis_id === "object"
                                    ? selectedReport.threat_analysis_id
                                    : null;
                            const parsed = parseReportContent(
                                selectedReport.report_content
                            );

                            return (
                                <div className="mt-5 space-y-3 text-sm">
                                    {analysis?.normalized_url && (
                                        <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-3.5">
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                                Analyzed URL
                                            </span>
                                            <p className="mt-1 break-all font-mono text-xs text-[#F4F7F2]">
                                                {analysis.normalized_url}
                                            </p>
                                        </div>
                                    )}

                                    {analysis && (
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-3.5">
                                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                                    Threat Level
                                                </span>
                                                <div className="mt-1.5">
                                                    <ThreatBadge
                                                        level={analysis.threat_level}
                                                    />
                                                </div>
                                            </div>

                                            <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-3.5">
                                                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                                    Threat Score
                                                </span>
                                                <p className="mt-1 text-lg font-bold text-[#B7F34A]">
                                                    {analysis.threat_score}/100
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    <div className="max-h-64 overflow-y-auto rounded-xl border border-[#1F2A23] bg-[#101512] p-3.5">
                                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                            Report Content
                                        </span>
                                        <pre className="mt-1.5 whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#F4F7F2]">
                                            {parsed?.notes ||
                                                selectedReport.report_content ||
                                                "No report details available."}
                                        </pre>
                                    </div>
                                </div>
                            );
                        })()}

                        <div className="mt-6 flex justify-end gap-3 border-t border-[#1F2A23] pt-4">
                            <button
                                type="button"
                                onClick={() => setSelectedReport(null)}
                                className="rounded-xl border border-[#1F2A23] bg-[#101512] px-4 py-2 text-xs font-semibold text-[#9AA69C] hover:text-[#F4F7F2]"
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                onClick={() => handleDownload(selectedReport)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B7F34A] px-4 py-2 text-xs font-semibold text-[#080B0A] hover:bg-[#C6F865]"
                            >
                                <Download size={14} />
                                Download PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
