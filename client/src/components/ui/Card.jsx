export function Card({ children, className = "", padding = true }) {
    return <div className={`relative bg-zinc-900 border border-zinc-800/90 rounded-2xl ${padding ? "p-5 sm:p-6" : ""} ${className}`}>{children}</div>;
}

export function CardHeader({ title, description, action, className = "" }) {
    return (
        <div className={`flex items-start justify-between gap-4 ${className}`}>
            <div>
                <h3 className="text-sm sm:text-base xl:text-lg text-zinc-100 tracking-tight">{title}</h3>
                {description && <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{description}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
