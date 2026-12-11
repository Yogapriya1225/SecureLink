import { useEffect, useState } from "react";
import {
    ScanSearch,
    ShieldCheck,
    ShieldAlert,
    ShieldX,
    Activity,
    ArrowRight,
    Clock,
    AlertCircle,
    ExternalLink
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../api/client";
import StatCard from "../components/StatCard";
import SystemBanner from "../components/SystemBanner";
import ThreatBadge from "../components/ThreatBadge";
import Loader from "../components/Loader";

export default function Dashboard() {
    const [urls, setUrls] = useState([]);
    const [totalUrls, setTotalUrls] = useState(0);
    const [totalScans, setTotalScans] = useState(0);
    const [threats, setThreats] = useState([]);
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        async function loadDashboard() {
            try {
                const [urlsRes, threatsRes, scansRes] = await Promise.allSettled([
                    api.get("/urls", { params: { limit: 100 } }),
                    api.get("/threats", { params: { limit: 100 } }),
                    api.get("/scans", { params: { limit: 100 } })
                ]);

                if (ignore) return;

                if (urlsRes.status === "fulfilled") {
                    const list = urlsRes.value.data.data || [];
                    setUrls(list);
                    setTotalUrls(
                        urlsRes.value.data.pagination?.total ?? list.length
                    );
                } else {
                    setError(
                        urlsRes.reason?.message ||
                            "Unable to load URL submissions."
                    );
                }

                if (threatsRes.status === "fulfilled") {
                    setThreats(threatsRes.value.data.data || []);
                }

                if (scansRes.status === "fulfilled") {
                    const scanList = scansRes.value.data.data || [];
                    setScans(scanList);
                    setTotalScans(
                        scansRes.value.data.pagination?.total ?? scanList.length
                    );
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message || "Unable to load dashboard.");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            ignore = true;
        };
    }, []);

    // Map scan ID -> submission ID, then submission ID -> latest threat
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

    const safeCount = threats.filter((item) =>
        ["low risk", "safe"].includes(String(item.threat_level).toLowerCase())
    ).length;
    const suspiciousCount = threats.filter((item) =>
        ["medium risk", "suspicious", "unknown"].includes(String(item.threat_level).toLowerCase())
    ).length;
    const maliciousCount = threats.filter((item) =>
        ["high risk", "malicious"].includes(String(item.threat_level).toLowerCase())
    ).length;

    if (loading) {
        return <Loader message="Loading dashboard..." />;
    }

    return (
        <div className="space-y-7">
            {/* Page Heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                        Security Overview
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                        Dashboard
                    </h1>
                    <p className="mt-1 text-sm text-[#9AA69C]">
                        Monitor submitted URLs, threat classifications, and scan activity.
                    </p>
                </div>

                <Link
                    to="/app/scan"
                    className="inline-flex w-fit items-center gap-2 rounded-xl bg-[#B7F34A] px-5 py-2.5 text-sm font-semibold text-[#080B0A] shadow-[0_0_25px_rgba(183,243,74,0.16)] transition hover:bg-[#C6F865]"
                >
                    <ScanSearch size={17} />
                    Scan New URL
                </Link>
            </div>

            <SystemBanner
                title="SecureLink protection is active"
                message="Submit any HTTP or HTTPS link to evaluate phishing indicators and risk scores."
                status="Active"
            />

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            {/* 5 Statistic Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                <StatCard
                    title="Total URLs Submitted"
                    value={totalUrls}
                    description="All submitted links"
                    icon={ScanSearch}
                    color="lime"
                />

                <StatCard
                    title="Low Risk URLs"
                    value={safeCount}
                    description="No strong warning signs"
                    icon={ShieldCheck}
                    color="green"
                />

                <StatCard
                    title="Medium / Unknown"
                    value={suspiciousCount}
                    description="Require review"
                    icon={ShieldAlert}
                    color="orange"
                />

                <StatCard
                    title="High Risk URLs"
                    value={maliciousCount}
                    description="Confirmed or strong risk"
                    icon={ShieldX}
                    color="red"
                />

                <StatCard
                    title="Total Scans"
                    value={totalScans}
                    description="Completed inspections"
                    icon={Activity}
                    color="lime"
                />
            </div>

            {/* Recent URL Submissions Table */}
            <section className="rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="flex flex-col gap-3 border-b border-[#1F2A23] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                        <h2 className="text-base font-semibold text-[#F4F7F2]">
                            Recent URL Submissions
                        </h2>
                        <p className="text-xs text-[#9AA69C]">
                            Latest URLs submitted from your workspace
                        </p>
                    </div>

                    <Link
                        to="/app/history"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B7F34A] transition hover:underline"
                    >
                        View All History
                        <ArrowRight size={14} />
                    </Link>
                </div>

                {urls.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[640px] border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[#1F2A23] bg-[#101512] text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                                    <th className="px-5 py-3.5 sm:px-6">Submitted URL</th>
                                    <th className="px-4 py-3.5">Threat Level</th>
                                    <th className="px-4 py-3.5">Scan Status</th>
                                    <th className="px-4 py-3.5">Submitted</th>
                                    <th className="px-5 py-3.5 text-right sm:px-6">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1F2A23] text-sm">
                                {urls.slice(0, 6).map((item) => {
                                    const matchedThreat =
                                        threatBySubmission.get(String(item._id)) ||
                                        threatByUrl.get(item.normalized_url);
                                    const submittedDate =
                                        item.submitted_at || item.createdAt;

                                    return (
                                        <tr
                                            key={item._id}
                                            className="transition hover:bg-[#18211C]"
                                        >
                                            <td className="max-w-xs px-5 py-4 sm:px-6">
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
                                                {submittedDate
                                                    ? new Date(
                                                          submittedDate
                                                      ).toLocaleDateString()
                                                    : "—"}
                                            </td>

                                            <td className="px-5 py-4 text-right sm:px-6">
                                                <Link
                                                    to={`/app/scan-results/${item._id}`}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-3 py-1.5 text-xs font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A]"
                                                >
                                                    <ScanSearch size={13} />
                                                    View Scan
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#1F2A23] bg-[#101512] text-[#B7F34A]">
                            <ScanSearch size={22} />
                        </div>
                        <h3 className="text-base font-semibold text-[#F4F7F2]">
                            No URLs submitted yet
                        </h3>
                        <p className="mt-1 max-w-sm text-xs text-[#9AA69C]">
                            Submit your first URL to inspect it for phishing patterns and security risks.
                        </p>
                        <Link
                            to="/app/scan"
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B7F34A] px-4 py-2 text-xs font-semibold text-[#080B0A] transition hover:bg-[#C6F865]"
                        >
                            Scan Your First URL
                        </Link>
                    </div>
                )}
            </section>

            {/* Recent Scan History */}
            <section className="rounded-2xl border border-[#1F2A23] bg-[#141B17]">
                <div className="flex flex-col gap-2 border-b border-[#1F2A23] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                        <h2 className="text-base font-semibold text-[#F4F7F2]">
                            Recent Scan History
                        </h2>
                        <p className="text-xs text-[#9AA69C]">
                            Latest automated scans executed on your submissions
                        </p>
                    </div>
                </div>

                {scans.length > 0 ? (
                    <div className="divide-y divide-[#1F2A23]">
                        {scans.slice(0, 5).map((scan) => {
                            const sub = scan.submission_id;
                            const subId = sub?._id || sub;

                            return (
                                <div
                                    key={scan._id}
                                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#18211C] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                >
                                    <div className="min-w-0 space-y-1">
                                        <p className="truncate font-mono text-xs font-medium text-[#F4F7F2]">
                                            {sub?.original_url ||
                                                sub?.normalized_url ||
                                                `Scan #${scan._id}`}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#9AA69C]">
                                            <span className="inline-flex items-center gap-1">
                                                <Clock size={12} />
                                                {scan.scanned_at || scan.createdAt
                                                    ? new Date(
                                                          scan.scanned_at || scan.createdAt
                                                      ).toLocaleString()
                                                    : "—"}
                                            </span>
                                            {scan.scan_type && (
                                                <span className="rounded bg-[#101512] px-2 py-0.5 font-mono text-[11px]">
                                                    {scan.scan_type}
                                                </span>
                                            )}
                                            {typeof scan.scan_duration === "number" && (
                                                <span>{scan.scan_duration} ms</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-3">
                                        <ThreatBadge
                                            level={scan.scan_status || "completed"}
                                        />
                                        {subId && (
                                            <Link
                                                to={`/app/scan-results/${subId}`}
                                                className="text-xs font-semibold text-[#B7F34A] hover:underline"
                                            >
                                                Inspect
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="px-6 py-10 text-center text-xs text-[#9AA69C]">
                        No scans recorded yet.
                    </div>
                )}
            </section>
        </div>
    );
}
