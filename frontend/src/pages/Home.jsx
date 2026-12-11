import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    ScanSearch,
    LockKeyhole,
    Activity,
    ArrowRight,
    Globe,
    ShieldAlert,
    CheckCircle2,
    Fingerprint,
    Radar,
    FileText,
    Link2,
    ChevronRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Home() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [quickUrl, setQuickUrl] = useState("");

    const features = [
        {
            icon: ScanSearch,
            title: "URL Threat Scanning",
            description:
                "Inspect suspicious links with rule-based heuristic analysis to surface phishing patterns and risk indicators.",
            number: "01"
        },
        {
            icon: ShieldAlert,
            title: "Threat Classification",
            description:
                "Evaluate every submission with a 0–100 threat score and clear Safe, Suspicious, or Malicious status badges.",
            number: "02"
        },
        {
            icon: Link2,
            title: "Protected Short Links",
            description:
                "Generate custom short URLs, manage active status or expiration dates, and monitor visit analytics by device and browser.",
            number: "03"
        },
        {
            icon: FileText,
            title: "PDF Security Reports",
            description:
                "Compile scan findings into structured security reports and download formatted PDFs for documentation.",
            number: "04"
        }
    ];

    const steps = [
        {
            step: "01",
            title: "Submit a URL",
            description:
                "Paste any HTTP or HTTPS link into the SecureLink scanner without opening the destination page."
        },
        {
            step: "02",
            title: "Automated Inspection",
            description:
                "The analysis engine evaluates URL structure, suspicious tokens, and host patterns to calculate a risk score."
        },
        {
            step: "03",
            title: "Act with Clarity",
            description:
                "Review detected indicators, track your scan history, shorten verified links, or export a PDF report."
        }
    ];

    function handleQuickScan(e) {
        e.preventDefault();
        const trimmed = quickUrl.trim();
        if (user) {
            navigate(
                trimmed
                    ? `/app/scan?url=${encodeURIComponent(trimmed)}`
                    : "/app/scan"
            );
        } else {
            navigate("/login");
        }
    }

    return (
        <div className="overflow-x-hidden bg-[#080B0A] text-[#F4F7F2]">
            {/* HERO SECTION */}
            <section className="relative px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24">
                <div className="pointer-events-none absolute -right-32 top-8 h-96 w-96 rounded-full bg-[#B7F34A]/8 blur-[120px]" />

                <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-14">
                    {/* Left content */}
                    <div className="lg:col-span-7">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#B7F34A]/25 bg-[#B7F34A]/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                            <ShieldCheck size={15} />
                            URL Security &amp; Phishing Detection
                        </div>

                        <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-[#F4F7F2] sm:text-5xl lg:text-6xl">
                            Inspect every link.
                            <span className="mt-2 block text-[#B7F34A]">
                                Prevent phishing before the click.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-relaxed text-[#9AA69C] sm:text-lg">
                            SecureLink gives individuals and security teams one unified workspace
                            to scan suspicious URLs, inspect threat scores, manage short links, and
                            generate downloadable security reports.
                        </p>

                        {/* Quick URL scan CTA */}
                        <form
                            onSubmit={handleQuickScan}
                            className="mt-8 flex max-w-xl flex-col gap-3 rounded-2xl border border-[#1F2A23] bg-[#101512] p-2.5 sm:flex-row sm:items-center"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5">
                                <Globe size={18} className="shrink-0 text-[#9AA69C]" />
                                <input
                                    type="text"
                                    value={quickUrl}
                                    onChange={(e) => setQuickUrl(e.target.value)}
                                    placeholder="https://example.com/verify-account"
                                    aria-label="URL to inspect"
                                    className="h-10 w-full bg-transparent text-sm text-[#F4F7F2] placeholder-[#6E7A70] focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#B7F34A] px-5 text-sm font-semibold text-[#080B0A] transition hover:bg-[#C6F865]"
                            >
                                <ScanSearch size={16} />
                                {user ? "Scan URL" : "Scan Now"}
                            </button>
                        </form>

                        <div className="mt-6 flex flex-wrap items-center gap-4">
                            <Link
                                to={user ? "/app/dashboard" : "/register"}
                                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#B7F34A] px-6 py-3 text-sm font-semibold text-[#080B0A] shadow-[0_0_25px_rgba(183,243,74,0.16)] transition hover:bg-[#C6F865]"
                            >
                                {user ? "Open Dashboard" : "Create Free Account"}
                                <ArrowRight
                                    size={17}
                                    className="transition group-hover:translate-x-0.5"
                                />
                            </Link>

                            <Link
                                to={user ? "/app/short-links" : "/login"}
                                className="inline-flex items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#141B17] px-6 py-3 text-sm font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:bg-[#19221D]"
                            >
                                <LockKeyhole size={16} className="text-[#83C94A]" />
                                {user ? "Manage Short Links" : "Sign In"}
                            </Link>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-[#9AA69C]">
                            <span className="inline-flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full bg-[#B7F34A]" />
                                HTTP &amp; HTTPS validation
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-[#83C94A]" />
                                Risk scoring &amp; indicator logs
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <Activity size={14} className="text-[#83C94A]" />
                                Link click &amp; device analytics
                            </span>
                        </div>
                    </div>

                    {/* Right security workspace preview */}
                    <div className="lg:col-span-5">
                        <div className="rounded-3xl border border-[#1F2A23] bg-[#141B17] p-5 shadow-2xl shadow-black/50 sm:p-6">
                            <div className="flex items-center justify-between border-b border-[#1F2A23] pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]">
                                        <Fingerprint size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-[#F4F7F2]">
                                            Threat Inspection Console
                                        </h3>
                                        <p className="text-xs text-[#9AA69C]">
                                            Automated URL analysis workflow
                                        </p>
                                    </div>
                                </div>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83C94A]/30 bg-[#83C94A]/10 px-2.5 py-1 text-[11px] font-semibold text-[#B7F34A]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#B7F34A]" />
                                    ACTIVE
                                </span>
                            </div>

                            <div className="mt-5 rounded-2xl border border-[#1F2A23] bg-[#101512] p-4">
                                <div className="flex items-center justify-between text-xs text-[#9AA69C]">
                                    <span>Target Endpoint</span>
                                    <span className="font-mono text-[#B7F34A]">rule_based</span>
                                </div>

                                <div className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-[#1F2A23] bg-[#080B0A] px-3.5 py-3 font-mono text-xs text-[#F4F7F2]">
                                    <Globe size={15} className="shrink-0 text-[#B7F34A]" />
                                    <span className="truncate">https://example.com</span>
                                </div>

                                <div className="mt-4 space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-[#9AA69C]">Threat Classification</span>
                                        <span className="font-semibold text-[#83C94A]">Safe / Suspicious / Malicious</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C251F]">
                                        <div className="h-full w-4/5 rounded-full bg-[#B7F34A]" />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3.5">
                                <div className="rounded-2xl border border-[#1F2A23] bg-[#101512] p-4">
                                    <ShieldCheck size={20} className="mb-2.5 text-[#B7F34A]" />
                                    <h4 className="text-xs font-semibold text-[#F4F7F2]">
                                        Indicator Checks
                                    </h4>
                                    <p className="mt-1 text-xs leading-relaxed text-[#9AA69C]">
                                        Flags risky patterns before users visit a link.
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-[#1F2A23] bg-[#101512] p-4">
                                    <Radar size={20} className="mb-2.5 text-[#83C94A]" />
                                    <h4 className="text-xs font-semibold text-[#F4F7F2]">
                                        Tracked Short Links
                                    </h4>
                                    <p className="mt-1 text-xs leading-relaxed text-[#9AA69C]">
                                        Control expiration and monitor click traffic.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#B7F34A]/20 bg-[#B7F34A]/8 px-4 py-3">
                                <CheckCircle2 size={18} className="shrink-0 text-[#B7F34A]" />
                                <p className="text-xs leading-relaxed text-[#F4F7F2]">
                                    Export completed threat evaluations directly to PDF security reports.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FEATURES SECTION */}
            <section className="border-t border-[#1E2822] bg-[#101512] px-4 py-20 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                            Core Capabilities
                        </p>
                        <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[#F4F7F2] sm:text-4xl">
                            Built for thorough link inspection
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-[#9AA69C]">
                            Every tool inside SecureLink is connected to a live analysis,
                            short-link, and reporting pipeline.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.number}
                                    className="group flex flex-col justify-between rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#B7F34A]/40"
                                >
                                    <div>
                                        <div className="mb-6 flex items-center justify-between">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A] transition group-hover:bg-[#B7F34A] group-hover:text-[#080B0A]">
                                                <Icon size={21} />
                                            </div>
                                            <span className="font-mono text-xs font-semibold text-[#6E7A70]">
                                                {feature.number}
                                            </span>
                                        </div>

                                        <h3 className="text-base font-semibold text-[#F4F7F2]">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-2.5 text-sm leading-relaxed text-[#9AA69C]">
                                            {feature.description}
                                        </p>
                                    </div>

                                    <Link
                                        to={user ? "/app/dashboard" : "/register"}
                                        className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B7F34A] transition group-hover:gap-2"
                                    >
                                        <span>Open workspace</span>
                                        <ChevronRight size={14} />
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS SECTION */}
            <section className="border-t border-[#1E2822] bg-[#080B0A] px-4 py-20 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-widest text-[#83C94A]">
                            How It Works
                        </p>
                        <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-[#F4F7F2] sm:text-4xl">
                            From suspicious link to clear verdict
                        </h2>
                    </div>

                    <div className="mt-12 grid gap-6 md:grid-cols-3">
                        {steps.map((item) => (
                            <div
                                key={item.step}
                                className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6"
                            >
                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#B7F34A]/25 bg-[#B7F34A]/10 font-mono text-xs font-bold text-[#B7F34A]">
                                    {item.step}
                                </span>
                                <h3 className="mt-5 text-lg font-semibold text-[#F4F7F2]">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-[#9AA69C]">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="px-4 pb-20 pt-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-7xl rounded-3xl border border-[#B7F34A]/25 bg-[#141B17] px-6 py-12 text-center shadow-[0_0_45px_rgba(183,243,74,0.06)] sm:px-12 sm:py-16">
                    <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]">
                        <ShieldCheck size={24} />
                    </div>

                    <h2 className="text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-4xl">
                        Ready to verify your links?
                    </h2>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#9AA69C] sm:text-base">
                        Sign in or create an account to submit URLs, inspect threat scores,
                        and manage your short links securely.
                    </p>

                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <Link
                            to={user ? "/app/scan" : "/register"}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#B7F34A] px-7 py-3.5 text-sm font-semibold text-[#080B0A] transition hover:bg-[#C6F865]"
                        >
                            {user ? "Scan a URL" : "Get Started"}
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
