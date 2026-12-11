import {
    ShieldCheck,
    ShieldAlert,
    ShieldX,
    Activity,
    AlertTriangle,
    CheckCircle2
} from "lucide-react";
import ThreatBadge from "./ThreatBadge";

export default function ScanResult({ scan, threat }) {
    if (!scan && !threat) {
        return (
            <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-8 text-center text-sm text-[#9AA69C]">
                No scan result is available.
            </div>
        );
    }

    const result = threat || scan?.threat_analysis_id || {};
    const level = result.threat_level || "Pending";
    const normalizedLevel = String(level).toLowerCase();
    const score = Math.min(100, Math.max(0, Number(result.threat_score ?? 0)));

    const Icon =
        normalizedLevel === "safe"
            ? ShieldCheck
            : normalizedLevel === "malicious"
                ? ShieldX
                : ShieldAlert;

    const iconColors =
        normalizedLevel === "safe"
            ? "border-[#83C94A]/30 bg-[#83C94A]/10 text-[#B7F34A]"
            : normalizedLevel === "malicious"
                ? "border-red-500/30 bg-red-500/10 text-red-400"
                : "border-amber-500/30 bg-amber-500/10 text-amber-400";

    const barColor =
        normalizedLevel === "safe"
            ? "bg-[#B7F34A]"
            : normalizedLevel === "malicious"
                ? "bg-red-500"
                : "bg-amber-400";

    const indicators = Array.isArray(result.detected_indicators)
        ? result.detected_indicators
        : [];

    return (
        <div className="space-y-6 rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 shadow-sm sm:p-7">
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-[#1F2A23] pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${iconColors}`}
                    >
                        <Icon size={24} />
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-[#F4F7F2]">
                            URL Scan Result
                        </h3>
                        <p className="text-sm text-[#9AA69C]">
                            Automated phishing and URL heuristic evaluation
                        </p>
                    </div>
                </div>

                <ThreatBadge level={level} />
            </div>

            {/* Score Meter */}
            <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-5">
                <div className="mb-3 flex items-end justify-between gap-4">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#9AA69C]">
                            Threat Risk Score
                        </span>
                        <div className="mt-1 flex items-baseline gap-1.5">
                            <span className="text-3xl font-bold tabular-nums text-[#F4F7F2]">
                                {score}
                            </span>
                            <span className="text-sm text-[#9AA69C]">/ 100</span>
                        </div>
                    </div>

                    {result.detection_method && (
                        <span className="rounded-lg border border-[#1F2A23] bg-[#141B17] px-2.5 py-1 font-mono text-xs text-[#9AA69C]">
                            {result.detection_method}
                        </span>
                    )}
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1C251F]">
                    <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${score}%` }}
                    />
                </div>
            </div>

            {/* Summary & Indicators Grid */}
            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-5">
                    <h4 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#F4F7F2]">
                        <Activity size={16} className="text-[#B7F34A]" />
                        Analysis Summary
                    </h4>

                    <p className="text-sm leading-relaxed text-[#9AA69C]">
                        {result.analysis_summary ||
                            "No analysis summary is available."}
                    </p>

                    {result.reviewed_at && (
                        <div className="mt-4 rounded-lg border border-[#B7F34A]/25 bg-[#141B17] p-3 text-xs">
                            <p className="font-semibold text-[#B7F34A]">
                                Analyst Reviewed ({new Date(result.reviewed_at).toLocaleString()})
                            </p>
                            {result.review_note && (
                                <p className="mt-1 text-[#9AA69C]">{result.review_note}</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-5">
                    <h4 className="mb-3 flex items-center justify-between text-sm font-semibold text-[#F4F7F2]">
                        <span>Detected Indicators</span>
                        <span className="rounded-full bg-[#141B17] px-2 py-0.5 text-xs font-medium text-[#9AA69C]">
                            {indicators.length}
                        </span>
                    </h4>

                    {indicators.length > 0 ? (
                        <ul className="space-y-2">
                            {indicators.map((indicator, index) => {
                                const isObj =
                                    indicator !== null &&
                                    typeof indicator === "object";

                                return (
                                    <li
                                        key={isObj ? indicator.code || index : index}
                                        className="flex items-start gap-2.5 rounded-lg border border-[#1F2A23] bg-[#141B17] px-3 py-2.5 text-xs leading-relaxed text-[#F4F7F2]"
                                    >
                                        <AlertTriangle
                                            size={14}
                                            className="mt-0.5 shrink-0 text-amber-400"
                                        />
                                        {isObj ? (
                                            <div className="min-w-0 flex-1 space-y-0.5">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="font-mono font-semibold text-[#B7F34A]">
                                                        {indicator.code || "INDICATOR"}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-[#9AA69C]">
                                                        +{indicator.weight ?? 0} ({indicator.source || "rules"})
                                                    </span>
                                                </div>
                                                {indicator.description && (
                                                    <p className="break-words text-[#9AA69C]">
                                                        {indicator.description}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <span className="break-words">{indicator}</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="flex items-center gap-2 rounded-lg border border-[#1F2A23] bg-[#141B17] px-3 py-2.5 text-xs text-[#9AA69C]">
                            <CheckCircle2
                                size={15}
                                className="shrink-0 text-[#83C94A]"
                            />
                            <span>No suspicious indicators reported.</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
