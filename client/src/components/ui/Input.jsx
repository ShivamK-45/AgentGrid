export function Input({ label, icon: Icon, error, helperText, className = "", ...props }) {
    return (
        <div className="space-y-1.5">
            {label && <label className="block text-[13px] text-zinc-300">{label}</label>}
            <div className="relative flex items-center">
                {Icon && (
                    <div className="absolute left-3.5 flex items-center pointer-events-none text-zinc-500">
                        <Icon className="size-4" />
                    </div>
                )}
                <input
                    className={`w-full h-10 ${Icon ? "pl-10" : "px-3.5"} pr-3.5 text-sm bg-zinc-950/60 focus:bg-zinc-950 border rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600 transition-colors ${error ? "border-rose-500/70 focus:border-rose-500" : "border-zinc-800"} ${className}`}
                    {...props}
                />
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            {!error && helperText && <p className="text-xs text-zinc-400">{helperText}</p>}
        </div>
    );
}

export function Textarea({ label, error, helperText, className = "", rows = 4, ...props }) {
    return (
        <div className="space-y-1.5">
            {label && <label className="block text-[13px] text-zinc-300 mb-2">{label}</label>}
            <textarea
                rows={rows}
                className={`w-full p-3.5 text-sm bg-zinc-950/60 focus:bg-zinc-950 border rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-600 transition-colors resize-y ${error ? "border-rose-500/70 focus:border-rose-500" : "border-zinc-800"} ${className}`}
                {...props}
            />
            {error && <p className="text-xs text-rose-400">{error}</p>}
            {!error && helperText && <p className="text-xs text-zinc-400">{helperText}</p>}
        </div>
    );
}

export function Select({ label, error, helperText, children, className = "", ...props }) {
    return (
        <div className="space-y-1.5">
            {label && <label className="block text-xs font-medium text-zinc-300">{label}</label>}
            <select className={`w-full h-10 px-3.5 text-sm bg-zinc-950/60 focus:bg-zinc-950 border rounded-xl text-zinc-100 focus:outline-none focus:border-zinc-600 transition-colors ${error ? "border-rose-500/70 focus:border-rose-500" : "border-zinc-800"} ${className}`} {...props}>
                {children}
            </select>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            {!error && helperText && <p className="text-xs text-zinc-400">{helperText}</p>}
        </div>
    );
}
