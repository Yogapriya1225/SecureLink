import {
    ShieldCheck,
    ShieldAlert,
    ShieldX,
    Clock,
    Loader2,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

const BADGE_STYLES = {
    safe: {
        icon: ShieldCheck,
        classes: "border-[#83C94A]/30 bg-[#83C94A]/12 text-[#B7F34A]",
        label: "Safe"
    },
    suspicious: {
        icon: ShieldAlert,
        classes: "border-amber-500/30 bg-amber-500/12 text-amber-400",
        label: "Suspicious"
    },
    malicious: {
        icon: ShieldX,
        classes: "border-red-500/30 bg-red-500/12 text-red-400",
        label: "Malicious"
    },
    completed: {
        icon: CheckCircle2,
        classes: "border-[#83C94A]/30 bg-[#83C94A]/10 text-[#83C94A]",
        label: "Completed"
    },
    scanned: {
        icon: CheckCircle2,
        classes: "border-[#83C94A]/30 bg-[#83C94A]/10 text-[#83C94A]",
        label: "Scanned"
    },
    scanning: {
        icon: Loader2,
        classes: "border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]",
        label: "Scanning"
    },
    failed: {
        icon: AlertCircle,
        classes: "border-red-500/30 bg-red-500/10 text-red-400",
        label: "Failed"
    },
    active: {
        icon: CheckCircle2,
        classes: "border-[#83C94A]/30 bg-[#83C94A]/12 text-[#B7F34A]",
        label: "Active"
    },
    inactive: {
        icon: AlertCircle,
        classes: "border-[#2A362E] bg-[#1A231E] text-[#9AA69C]",
        label: "Inactive"
    },
    pending: {
        icon: Clock,
        classes: "border-[#2A362E] bg-[#1A231E] text-[#9AA69C]",
        label: "Pending"
    }
};

export default function ThreatBadge({ level = "Pending" }) {
    const raw = String(level || "Pending").trim();
    const key = raw.toLowerCase();
    const config = BADGE_STYLES[key] || {
        icon: Clock,
        classes: "border-[#2A362E] bg-[#1A231E] text-[#9AA69C]",
        label: raw
    };

    const Icon = config.icon;

    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide ${config.classes}`}
        >
            <Icon
                size={13}
                className={key === "scanning" ? "animate-spin" : undefined}
            />
            <span>{config.label}</span>
        </span>
    );
}
