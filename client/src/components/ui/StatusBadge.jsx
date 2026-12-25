import { CheckIcon, Clock, Loader2, XCircle, Ban } from "lucide-react";

const STATUS_MAP = {
    pending: { label: "Pending", classes: "bg-zinc-800 text-zinc-300 border-zinc-700", Icon: Clock },
    running: { label: "Running", classes: "bg-blue-500/10 text-blue-400 border-blue-500/20", Icon: Loader2, spin: true },
    completed: { label: "Completed", classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", Icon: CheckIcon },
    failed: { label: "Failed", classes: "bg-rose-500/10 text-rose-400 border-rose-500/20", Icon: XCircle },
    cancelled: { label: "Cancelled", classes: "bg-zinc-800 text-zinc-400 border-zinc-700", Icon: Ban },
};

export function StatusBadge({ status }) {
    const config = STATUS_MAP[status] || STATUS_MAP.pending;
    const Icon = config.Icon;
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.classes}`}>
            <Icon className={`size-3 ${config.spin ? "animate-spin" : ""}`} />
            <span>{config.label}</span>
        </span>
    );
}
