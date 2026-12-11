import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
    ScanSearch,
    ArrowLeft,
    RefreshCw,
    FileText,
    Link2,
    AlertCircle
} from "lucide-react";

import api from "../api/client";
import ScanResult from "../components/ScanResult";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function URLScanResults() {
    const { id } = useParams();

    const [submission, setSubmission] = useState(null);
    const [scan, setScan] = useState(null);
    const [threat, setThreat] = useState(null);
    const [loading, setLoading] = useState(true);
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState("");

    const runScan = useCallback(async () => {
        try {
            setScanning(true);
            setError("");

            const response = await api.post(`/scans/${id}`);
            const scanData = response.data.scan;
            const threatData = response.data.analysis || null;

            setScan(scanData);
            setThreat(threatData);
        } catch (err) {
            setError(err.message || "Unable to scan this URL.");
        } finally {
            setScanning(false);
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        let ignore = false;

        async function loadOrExecuteScan() {
            try {
                const [urlRes, scansRes] = await Promise.allSettled([
                    api.get(`/urls/${id}`),
                    api.get("/scans", { params: { submission_id: id, limit: 1 } })
                ]);
                if (ignore) return;

                if (urlRes.status === "fulfilled") {
                    setSubmission(urlRes.value.data.data || null);
                }

                const existingScan = scansRes.status === "fulfilled"
                    ? (scansRes.value.data.data || [])[0]
                    : null;

                if (existingScan?._id) {
                    const detailRes = await api.get(`/scans/${existingScan._id}`);
                    if (ignore) return;
                    setScan(detailRes.data.data || existingScan);
                    setThreat(detailRes.data.analysis || null);
                } else {
                    const scanRes = await api.post(`/scans/${id}`);
                    if (ignore) return;
                    setScan(scanRes.data.scan || null);
                    setThreat(scanRes.data.analysis || null);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to scan this URL.");
                }
            } finally {
                if (!ignore) {
                    setScanning(false);
                    setLoading(false);
                }
            }
        }

        loadOrExecuteScan();

        return () => {
            ignore = true;
        };
    }, [id]);

    if (loading) {
        return <Loader message="Analyzing URL security..." />;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Link
                        to="/app/history"
                        className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9AA69C] transition hover:text-[#B7F34A]"
                    >
                        <ArrowLeft size={14} />
                        Back to URL History
                    </Link>

                    <h1 className="text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        Scan Results
                    </h1>
                    <p className="mt-1 font-mono text-xs text-[#9AA69C]">
                        {submission?.original_url ||
                            threat?.normalized_url ||
                            "Detailed threat evaluation for your submitted URL."}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {threat?._id &&
                        !["High Risk", "Malicious"].includes(threat.threat_level) && (
                        <Link
                            to={`/app/short-links?submissionId=${id}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-4 py-2.5 text-xs font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                        >
                            <Link2 size={15} />
                            Create Short Link
                        </Link>
                    )}

                    {threat?._id && (
                        <Link
                            to={`/app/reports?threatId=${threat._id}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-4 py-2.5 text-xs font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]"
                        >
                            <FileText size={15} />
                            Create Report
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={runScan}
                        disabled={scanning}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#B7F34A] px-4 py-2.5 text-xs font-semibold text-[#080B0A] transition hover:bg-[#C6F865] disabled:opacity-60"
                    >
                        <RefreshCw
                            size={15}
                            className={scanning ? "animate-spin" : undefined}
                        />
                        <span>{scanning ? "Scanning..." : "Scan Again"}</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            {/* Scan metadata */}
            {scan && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            Scan ID
                        </span>
                        <p className="mt-1.5 truncate font-mono text-xs text-[#F4F7F2]">
                            {scan._id}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            Scan Status
                        </span>
                        <div className="mt-1.5">
                            <ThreatBadge level={scan.scan_status || "Completed"} />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            Detection Type
                        </span>
                        <p className="mt-1.5 font-mono text-xs text-[#F4F7F2]">
                            {scan.scan_type || "rule_based"}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            Duration
                        </span>
                        <p className="mt-1.5 text-sm font-semibold tabular-nums text-[#B7F34A]">
                            {typeof scan.scan_duration === "number"
                                ? `${scan.scan_duration} ms`
                                : "Completed"}
                        </p>
                    </div>
                </div>
            )}

            <ScanResult scan={scan} threat={threat} />

            {!scan && !error && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#1F2A23] bg-[#141B17] px-6 py-12 text-center">
                    <ScanSearch size={32} className="mb-3 text-[#B7F34A]" />
                    <h3 className="text-base font-semibold text-[#F4F7F2]">
                        No scan result available
                    </h3>
                    <p className="mt-1 text-xs text-[#9AA69C]">
                        Try scanning this submission again.
                    </p>
                </div>
            )}
        </div>
    );
}
