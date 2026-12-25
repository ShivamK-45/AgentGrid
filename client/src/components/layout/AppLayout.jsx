import { useState } from "react";
import { Sidebar } from "./Sidebar.jsx";
import { Header } from "./Header.jsx";

export function AppLayout({ title, subtitle, actions, children }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="min-h-screen flex bg-zinc-950 text-zinc-100">
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
            <div className="flex-1 flex flex-col min-w-0">
                <Header title={title} subtitle={subtitle} actions={actions} onOpenMobileMenu={() => setMobileOpen(true)} />
                <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
            </div>
        </div>
    );
}
