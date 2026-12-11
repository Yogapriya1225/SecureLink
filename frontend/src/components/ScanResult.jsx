import {
    ShieldCheck,
    ShieldAlert,
    ShieldX,
    HelpCircle,
    Activity,
    AlertTriangle,
    CheckCircle2,
    Sparkles,
    Globe,
    Cpu
} from "lucide-react";
import ThreatBadge from "./ThreatBadge";

const GEMINI_ASSESSMENT_LABELS = {
    confirmed_malicious_evidence: "Confirmed Malicious Evidence",
    suspicious_characteristics: "Suspicious Characteristics",
    legitimate_characteristics: "Legitimate-Looking Characteristics",
    insufficient_information: "Insufficient Information"
};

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

    const isLow = normalizedLevel === "low risk" || normalizedLevel === "safe";
    const isHigh = normalizedLevel === "high risk" || normalizedLevel === "malicious";
    const isUnknown = normalizedLevel === "unknown";

    const Icon = isLow
        ? ShieldCheck
        : isHigh
            ? ShieldX
            : isUnknown
                ? HelpCircle
                : ShieldAlert;

    const iconColors = isLow
        ? "border-[#83C94A]/30 bg-[#83C94A]/10 text-[#B7F34A]"
        : isHigh
            ? "border-red-500/30 bg-red-500/10 text-red-400"
            : isUnknown
                ? "border-sky-500/30 bg-sky-500/10 text-sky-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-400";

    const barColor = isLow
        ? "bg-[#B7F34A]"
        : isHigh
            ? "bg-red-500"
            : isUnknown
                ? "bg-sky-400"
                : "bg-amber-400";

    const indicators = Array.isArray(result.detected_indicators)
        ? result.detected_indicators
        : [];
    const mlPrediction = result.ml_prediction;
    const threatIntel = result.threat_intelligence;
    const domainIntel = result.domain_intelligence;
    const gemini = result.gemini_analysis;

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
                            SecureLink Final Classification
                        </h3>
                        <p className="text-sm text-[#9AA69C]">
                            Combined ML, rule-based, domain, threat intelligence, and AI analysis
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
                            Risk Score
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

            {/* ML, Domain & Threat Intelligence Evidence Row */}
            {(mlPrediction || threatIntel || domainIntel) && (
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-4">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            <Cpu size={13} className="text-[#B7F34A]" />
                            ML Prediction
                        </span>
                        {mlPrediction?.available ? (
                            <div className="mt-2 space-y-1 text-xs">
                                <p className="font-semibold text-[#F4F7F2]">
                                    {mlPrediction.label} ({(mlPrediction.probability * 100).toFixed(1)}% phishing)
                                </p>
                                <p className="text-[#9AA69C]">
                                    Model confidence: {mlPrediction.confidence !== null ? `${(mlPrediction.confidence * 100).toFixed(1)}%` : "Unavailable"}
                                </p>
                            </div>
                        ) : (
                            <p className="mt-2 text-xs text-[#9AA69C]">
                                ML model unavailable for this scan.
                            </p>
                        )}
                    </div>

                    <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-4">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            <Globe size={13} className="text-[#83C94A]" />
                            Domain Intelligence
                        </span>
                        <p className="mt-2 text-xs font-semibold capitalize text-[#F4F7F2]">
                            DNS: {domainIntel?.status || "skipped"}
                        </p>
                        <p className="mt-1 text-xs text-[#9AA69C]">
                            {domainIntel?.note || "No domain metadata recorded."}
                        </p>
                    </div>

                    <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-4">
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#9AA69C]">
                            <ShieldAlert size={13} className="text-amber-400" />
                            Threat Intelligence
                        </span>
                        <p className="mt-2 text-xs font-semibold capitalize text-[#F4F7F2]">
                            Status: {(threatIntel?.status || "not_configured").replace(/_/g, " ")}
                        </p>
                        <p className="mt-1 text-xs text-[#9AA69C]">
                            {threatIntel?.matches?.length
                                ? `Matches: ${threatIntel.matches.join(", ")}`
                                : threatIntel?.status === "checked"
                                    ? "No matches in Google Safe Browsing (not a safety guarantee)."
                                    : "No external threat feed match reported."}
                        </p>
                    </div>
                </div>
            )}

            {/* Summary & Indicators Grid */}
            <div className="grid gap-5 lg:grid-cols-2">
                <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-5">
                    <h4 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#F4F7F2]">
                        <Activity size={16} className="text-[#B7F34A]" />
                        Analysis Explanation
                    </h4>

                    <p className="text-sm leading-relaxed text-[#9AA69C]">
                        {result.explanation ||
                            result.analysis_summary ||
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

            {/* AI-Powered Gemini Analysis (Supporting Evidence) */}
            {gemini && (
                <div className="rounded-xl border border-[#1F2A23] bg-[#101512] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1F2A23] pb-3">
                        <div className="flex items-center gap-2">
                            <Sparkles size={16} className="text-[#B7F34A]" />
                            <h4 className="text-sm font-semibold text-[#F4F7F2]">
                                AI-Powered Gemini Analysis
                            </h4>
                            <span className="rounded-md border border-[#1F2A23] bg-[#141B17] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#9AA69C]">
                                Supporting Evidence
                            </span>
                        </div>

                        {gemini.status === "analyzed" && gemini.assessment && (
                            <span className="rounded-full border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-2.5 py-0.5 text-xs font-semibold text-[#B7F34A]">
                                {GEMINI_ASSESSMENT_LABELS[gemini.assessment] || gemini.assessment}
                            </span>
                        )}
                    </div>

                    {gemini.status === "analyzed" ? (
                        <div className="mt-4 space-y-3 text-xs">
                            <p className="leading-relaxed text-[#F4F7F2]">
                                {gemini.reasoning_summary}
                            </p>

                            {Array.isArray(gemini.suspicious_indicators) &&
                                gemini.suspicious_indicators.length > 0 && (
                                    <div>
                                        <p className="mb-1.5 font-semibold uppercase tracking-wider text-[#9AA69C]">
                                            Suspicious Indicators Identified by Gemini
                                        </p>
                                        <ul className="space-y-1.5">
                                            {gemini.suspicious_indicators.map((item, idx) => (
                                                <li
                                                    key={idx}
                                                    className="flex items-start gap-2 rounded-lg border border-[#1F2A23] bg-[#141B17] px-3 py-2 text-[#F4F7F2]"
                                                >
                                                    <AlertTriangle size={13} className="mt-0.5 shrink-0 text-amber-400" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                            {gemini.recommended_action && (
                                <div className="rounded-lg border border-[#B7F34A]/20 bg-[#141B17] px-3.5 py-2.5">
                                    <span className="font-semibold text-[#B7F34A]">
                                        Recommended Precautions:{" "}
                                    </span>
                                    <span className="text-[#9AA69C]">
                                        {gemini.recommended_action}
                                    </span>
                                </div>
                            )}

                            <p className="text-[11px] text-[#6E7A70]">
                                Note: Submitted URLs and extracted structural features may be sent to Google&apos;s Gemini service for supporting analysis. Final SecureLink classification is determined independently by combining all available detection signals.
                            </p>
                        </div>
                    ) : (
                        <p className="mt-3 text-xs text-[#9AA69C]">
                            Gemini AI analysis status: {gemini.status.replace(/_/g, " ")}. Submitted URLs and extracted features are only sent when Gemini analysis is enabled and configured.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
