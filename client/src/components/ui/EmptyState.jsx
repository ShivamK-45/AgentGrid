export function EmptyState({ icon: Icon, title, description, action }) {
    return (
        <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/50">
            {Icon && (
                <div className="size-11 rounded-2xl bg-zinc-800 text-zinc-400 flex items-center justify-center mb-3">
                    <Icon className="size-5" />
                </div>
            )}
            <h3 className="text-zinc-100">{title}</h3>
            {description && <p className="text-[13px] text-zinc-400 mt-1 max-w-sm font-light">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
