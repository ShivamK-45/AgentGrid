import { Menu } from "lucide-react";

export function Header({ title, subtitle, actions, onOpenMobileMenu }) {
    return (
        <header className="sticky top-0 z-20 h-16 bg-zinc-900/90 backdrop-blur-xs border-b border-zinc-800 px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
            <div className="flex items-center gap-3 min-w-0">
                <button onClick={onOpenMobileMenu} className="lg:hidden p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-full transition cursor-pointer" aria-label="Open navigation">
                    <Menu className="size-5" />
                </button>
                <div className="min-w-0">
                    <h1 className="text-base font-heading font-medium text-zinc-100 truncate tracking-tight">{title}</h1>
                    {subtitle && <p className="text-xs text-zinc-400 truncate hidden sm:block leading-relaxed">{subtitle}</p>}
                </div>
            </div>
            {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>
    );
}
