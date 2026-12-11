import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#080B0A] px-4 py-16 text-center text-[#F4F7F2]">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <ShieldAlert size={32} />
            </div>

            <span className="font-mono text-sm font-bold tracking-widest text-[#B7F34A]">
                ERROR 404
            </span>

            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Page Not Found
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9AA69C]">
                The route you requested does not exist or may have been moved.
            </p>

            <Link
                to="/"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#B7F34A] px-6 py-3 text-sm font-semibold text-[#080B0A] transition hover:bg-[#C6F865]"
            >
                <ArrowLeft size={17} />
                Back to Home
            </Link>
        </div>
    );
}
