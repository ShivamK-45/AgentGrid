import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "./Button.jsx";

export function Modal({ open, onClose, title, description, children, maxWidth = "max-w-lg" }) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && onClose?.();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className={`w-full ${maxWidth} bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/50`} role="dialog" aria-modal="true">
                <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-800">
                    <div>
                        <h3 className="text-base lg:text-lg text-zinc-100 tracking-tight">{title}</h3>
                        {description && <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">{description}</p>}
                    </div>
                    <button onClick={onClose} className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition-colors cursor-pointer" aria-label="Close modal">
                        <X className="size-4" />
                    </button>
                </div>
                <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
            </div>
        </div>
    );
}

export function ConfirmDialog({ open, onClose, onConfirm, title = "Confirm action", description = "Are you sure you want to continue? This action cannot be undone.", confirmLabel = "Confirm", variant = "danger", loading = false }) {
    return (
        <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
            <p className="text-sm text-zinc-300 leading-relaxed">{description}</p>
            <div className="flex items-center justify-end gap-2.5 mt-6">
                <Button variant="outline" onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <Button variant={variant} onClick={onConfirm} loading={loading}>
                    {confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}
