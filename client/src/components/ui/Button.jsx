import { Loader2 } from "lucide-react";

const VARIANTS = {
    primary: "bg-zinc-100 text-zinc-950 hover:bg-white border-transparent",
    secondary: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border-transparent",
    outline: "bg-zinc-900 text-zinc-200 hover:bg-zinc-800 border-zinc-800",
    ghost: "bg-transparent text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 border-transparent",
    danger: "bg-rose-600 text-white hover:bg-rose-500 border-transparent",
};

const SIZES = {
    sm: "h-8 px-3 text-xs gap-1.5",
    md: "h-9 px-4 text-sm gap-2",
    lg: "h-10 px-5 text-sm gap-2",
};

export function Button({ children, variant = "primary", size = "md", loading = false, isLoading = false, disabled = false, className = "", type = "button", ...props }) {
    const isBusy = loading || isLoading;
    return (
        <button
            type={type}
            disabled={disabled || isBusy}
            className={`inline-flex items-center justify-center font-medium rounded-xl border transition-all active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-zinc-400/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
            {...props}
        >
            {isBusy && <Loader2 className="size-3.5 animate-spin" />}
            {children}
        </button>
    );
}
