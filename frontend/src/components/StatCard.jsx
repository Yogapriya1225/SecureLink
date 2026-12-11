const ACCENT_MAP = {
    lime: {
        iconWrap: "border-[#B7F34A]/25 bg-[#B7F34A]/10 text-[#B7F34A]",
        value: "text-[#F4F7F2]"
    },
    green: {
        iconWrap: "border-[#83C94A]/25 bg-[#83C94A]/10 text-[#83C94A]",
        value: "text-[#B7F34A]"
    },
    orange: {
        iconWrap: "border-amber-500/25 bg-amber-500/10 text-amber-400",
        value: "text-amber-300"
    },
    red: {
        iconWrap: "border-red-500/25 bg-red-500/10 text-red-400",
        value: "text-red-300"
    }
};

export default function StatCard({
    title,
    value,
    description,
    icon: Icon,
    color = "lime"
}) {
    const theme = ACCENT_MAP[color] || ACCENT_MAP.lime;

    return (
        <div className="group flex flex-col justify-between rounded-2xl border border-[#1F2A23] bg-[#141B17] p-5 shadow-sm transition-all duration-200 hover:border-[#B7F34A]/35 hover:bg-[#17201B]">
            <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA69C]">
                    {title}
                </p>

                {Icon && (
                    <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${theme.iconWrap}`}
                    >
                        <Icon size={19} />
                    </div>
                )}
            </div>

            <div className="mt-4">
                <div className={`text-3xl font-bold tracking-tight tabular-nums ${theme.value}`}>
                    {value ?? 0}
                </div>

                {description && (
                    <p className="mt-1.5 text-xs text-[#9AA69C]">{description}</p>
                )}
            </div>
        </div>
    );
}
