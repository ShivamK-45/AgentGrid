import { useState, useRef, useEffect } from "react";

export function Dropdown({ trigger, items, align = "right" }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handleClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    return (
        <div className="relative inline-block" ref={ref}>
            <div
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen((v) => !v);
                }}
            >
                {trigger}
            </div>
            {open && (
                <div className={`absolute z-30 mt-1.5 w-48 bg-zinc-900 border border-zinc-800 rounded-xl py-1.5 shadow-xl shadow-black/40 ${align === "right" ? "right-0" : "left-0"}`}>
                    {items.map((item, idx) => (
                        <button
                            key={idx}
                            onClick={(e) => {
                                e.stopPropagation();
                                setOpen(false);
                                item.onClick?.();
                            }}
                            className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-left transition-colors cursor-pointer ${item.danger ? "text-rose-400 hover:bg-rose-500/10" : "text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"}`}
                        >
                            {item.icon && <item.icon className="size-3.5 shrink-0" />}
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
