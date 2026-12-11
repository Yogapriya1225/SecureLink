import { ExternalLink, CalendarDays, ScanSearch } from "lucide-react";
import { Link } from "react-router-dom";
import ThreatBadge from "./ThreatBadge";

export default function URLCard({ submission, threatLevel }) {
    if (!submission) {
        return null;
    }

    const url = submission.original_url || "URL not available";
    const badgeValue = threatLevel || submission.status || "Pending";
    const formattedDate = submission.submitted_at
        ? new Date(submission.submitted_at).toLocaleDateString()
        : submission.createdAt
            ? new Date(submission.createdAt).toLocaleDateString()
            : "Date unavailable";

    return (
        <div className="flex flex-col justify-between rounded-2xl border border-[#1F2A23] bg-[#141B17] p-5 transition-all duration-200 hover:border-[#B7F34A]/35 hover:bg-[#17201B]">
            <div>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#1F2A23] bg-[#101512] text-[#B7F34A]">
                        <ExternalLink size={17} />
                    </div>

                    <ThreatBadge level={badgeValue} />
                </div>

                <h3
                    className="mt-4 break-all font-mono text-sm font-medium leading-relaxed text-[#F4F7F2]"
                    title={url}
                >
                    {url}
                </h3>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#1F2A23] pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#9AA69C]">
                    <CalendarDays size={14} />
                    {formattedDate}
                </span>

                <Link
                    to={`/app/scan-results/${submission._id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-3 py-1.5 text-xs font-semibold text-[#B7F34A] transition hover:bg-[#B7F34A] hover:text-[#080B0A]"
                >
                    <ScanSearch size={14} />
                    View Scan
                </Link>
            </div>
        </div>
    );
}
