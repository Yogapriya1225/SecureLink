import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    ScanSearch,
    Link2,
    ShieldCheck,
    AlertCircle,
    LockKeyhole,
    CheckCircle2
} from "lucide-react";

import api from "../api/client";

export default function URLSubmission() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [url, setUrl] = useState(searchParams.get("url") || "");
    const [submissionType, setSubmissionType] = useState("manual");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        try {
            const parsedUrl = new URL(url);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                setError("Only HTTP and HTTPS URLs are allowed.");
                return;
            }
        } catch {
            setError("Please enter a valid URL.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/urls", {
                url: url.trim(),
                submission_type: submissionType
            });

            const submission = response.data.data || response.data.submission;

            if (!submission?._id) {
                throw new Error(
                    "URL was submitted, but no submission ID was returned."
                );
            }

            navigate(`/app/scan-results/${submission._id}`);
        } catch (err) {
            setError(err.message || "Unable to submit URL.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                    URL Security
                </span>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                    Scan a URL
                </h1>
                <p className="mt-1 text-sm text-[#9AA69C]">
                    Submit a web address to analyze phishing indicators and calculate its risk score.
                </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 sm:p-8 lg:col-span-7">
                    <div className="mb-6 flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]">
                            <ShieldCheck size={24} />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-[#F4F7F2]">
                                Enter URL for Analysis
                            </h2>
                            <p className="text-xs text-[#9AA69C]">
                                SecureLink inspects submitted links safely without visiting them in your browser.
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                            <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="submit-url-input"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Website URL
                            </label>
                            <div className="relative flex items-center">
                                <Link2
                                    size={17}
                                    className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                                />
                                <input
                                    id="submit-url-input"
                                    type="url"
                                    placeholder="https://example.com"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    required
                                    className="h-12 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 font-mono text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="submit-url-source"
                                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                            >
                                Submission Source
                            </label>
                            <select
                                id="submit-url-source"
                                value={submissionType}
                                onChange={(e) => setSubmissionType(e.target.value)}
                                className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] px-3.5 text-sm capitalize text-[#F4F7F2] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                            >
                                {["manual", "email", "sms", "social", "other"].map((type) => (
                                    <option key={type} value={type}>
                                        {type.toUpperCase()}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#B7F34A] px-5 text-sm font-semibold text-[#080B0A] shadow-[0_0_25px_rgba(183,243,74,0.16)] transition hover:bg-[#C6F865] disabled:opacity-60 sm:w-auto"
                        >
                            <ScanSearch size={17} />
                            <span>{loading ? "Submitting & Scanning..." : "Submit URL for Scan"}</span>
                        </button>
                    </form>

                    <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#1F2A23] bg-[#101512] px-4 py-3 text-xs text-[#9AA69C]">
                        <LockKeyhole size={15} className="shrink-0 text-[#B7F34A]" />
                        <span>
                            Safety tip: Never open unverified links directly in your browser before scanning them.
                        </span>
                    </div>
                </div>

                {/* Inspection checklist card */}
                <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 lg:col-span-5">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-[#F4F7F2]">
                        What SecureLink Checks
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9AA69C]">
                        Each submitted URL undergoes automated rule-based evaluation to generate a risk score and verdict.
                    </p>

                    <ul className="mt-5 space-y-3">
                        {[
                            "Protocol validation (HTTP vs HTTPS)",
                            "Suspicious keyword and brand impersonation patterns",
                            "Raw IP address hostnames or unusual port usage",
                            "Excessive subdomains, obfuscated characters, and length checks"
                        ].map((item) => (
                            <li
                                key={item}
                                className="flex items-start gap-2.5 rounded-xl border border-[#1F2A23] bg-[#101512] px-3.5 py-3 text-xs text-[#F4F7F2]"
                            >
                                <CheckCircle2
                                    size={15}
                                    className="mt-0.5 shrink-0 text-[#83C94A]"
                                />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
