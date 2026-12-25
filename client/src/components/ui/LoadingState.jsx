import { Loader2 } from "lucide-react";

export function LoadingState({ message = "Loading..." }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-zinc-400">
            <Loader2 className="size-6 animate-spin text-zinc-500 mb-2.5" />
            <p className="text-xs font-medium">{message}</p>
        </div>
    );
}
