import { ShieldCheck, Activity } from "lucide-react";

export default function SystemBanner({
    title = "Your security matters",
    message = "SecureLink is ready to analyze your URLs.",
    status = "Active"
}) {
    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#B7F34A]/20 bg-[#101512] p-4 shadow-[0_0_30px_rgba(183,243,74,0.04)] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
            <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]">
                    <ShieldCheck size={22} />
                </div>

                <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#F4F7F2] sm:text-base">
                        {title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#9AA69C] sm:text-sm">
                        {message}
                    </p>
                </div>
            </div>

            <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[#83C94A]/30 bg-[#83C94A]/10 px-3 py-1.5 text-xs font-semibold text-[#B7F34A]">
                <span className="h-2 w-2 rounded-full bg-[#B7F34A] shadow-[0_0_8px_#B7F34A]" />
                <Activity size={13} />
                <span>{status}</span>
            </div>
        </div>
    );
}
