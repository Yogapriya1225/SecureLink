import { ShieldCheck } from "lucide-react";

export default function Loader({ message = "Loading..." }) {
    return (
        <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-4 px-4 py-12 text-center">
            <div className="relative flex h-14 w-14 items-center justify-center">
                <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#1F2A23] border-t-[#B7F34A]" />
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#141B17] text-[#B7F34A] shadow-[0_0_20px_rgba(183,243,74,0.12)]">
                    <ShieldCheck size={20} />
                </div>
            </div>

            <div className="space-y-1">
                <p className="text-sm font-medium text-[#F4F7F2]">{message}</p>
                <p className="text-xs text-[#9AA69C]">SecureLink threat engine</p>
            </div>
        </div>
    );
}
