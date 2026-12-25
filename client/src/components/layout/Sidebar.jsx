import { NavLink } from "react-router-dom";
import { LayoutDashboard, Bot, ListChecks, FolderOpen, PanelLeftClose, PanelLeftOpen, X, LogOut } from "lucide-react";
import { DUMMY_USER } from "../../assets/assets.js";

const NAV_GROUPS = [
    {
        label: "Workspace",
        items: [
            { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
            { to: "/bots", label: "My Bots", icon: Bot },
            { to: "/tasks", label: "Tasks", icon: ListChecks },
        ],
    },
    {
        label: "Resources",
        items: [{ to: "/files", label: "Files & Reports", icon: FolderOpen }],
    },
];

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
    const { user, logout } = { user: DUMMY_USER, logout: () => {} };

    const sidebarContent = (isMobile = false) => (
        <div className="flex flex-col h-full bg-zinc-900 border-r border-zinc-800 select-none">
            {/* Brand */}
            <div className="flex items-center justify-between h-14 px-4 border-b border-zinc-800 shrink-0">
                <NavLink to="/" onClick={() => isMobile && setMobileOpen(false)} className="flex items-center gap-2.5 overflow-hidden">
                    <img src="/logo.svg" alt="Logo" className="size-5.5 shrink-0" />
                    {(!collapsed || isMobile) && <span className="text-lg font-medium truncate text-white">GreatBot</span>}
                </NavLink>

                {isMobile ? (
                    <button onClick={() => setMobileOpen(false)} className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition cursor-pointer">
                        <X className="size-4" />
                    </button>
                ) : (
                    <button onClick={() => setCollapsed((c) => !c)} className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition cursor-pointer hidden lg:flex" title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
                        {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-4 space-y-6">
                {NAV_GROUPS.map((group) => (
                    <div key={group.label}>
                        {(!collapsed || isMobile) && <p className="px-4 mb-2 text-xs uppercase tracking-wider text-zinc-500">{group.label}</p>}
                        <div className="space-y-0.5">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        end={item.end}
                                        onClick={() => isMobile && setMobileOpen(false)}
                                        title={collapsed && !isMobile ? item.label : undefined}
                                        className={({ isActive }) => `relative flex items-center gap-2.5 px-4.5 py-2 text-sm transition-colors ${isActive ? "bg-blue-500/15" : "text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-100"} ${collapsed && !isMobile ? "justify-center" : ""}`}
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <Icon className={isActive ? "text-blue-200 size-4 shrink-0" : "size-4 shrink-0"} />
                                                {(!collapsed || isMobile) && <span className={isActive ? "truncate text-blue-200 font-medium" : "truncate"}>{item.label}</span>}
                                                {isActive && <div className="absolute left-0 top-0 w-1 bg-blue-400 rounded-r-full h-full"></div>}
                                            </>
                                        )}
                                    </NavLink>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* User Profile */}
            <div className="p-3 border-t border-zinc-800 shrink-0">
                <div className={`flex items-center gap-2.5 p-2 ${collapsed && !isMobile ? "justify-center" : ""}`}>
                    <div className="size-8 rounded-full bg-zinc-800 text-zinc-100 font-semibold text-xs flex items-center justify-center shrink-0 border border-zinc-700">{(user?.name || "U").slice(0, 2).toUpperCase()}</div>
                    {(!collapsed || isMobile) && (
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-zinc-100 truncate">{user?.name || "User"}</p>
                            <p className="text-[11px] text-zinc-400 truncate">{user?.email}</p>
                        </div>
                    )}
                    {(!collapsed || isMobile) && (
                        <button onClick={logout} title="Log out" className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition cursor-pointer">
                            <LogOut className="size-3.5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className={`hidden lg:block shrink-0 transition-all duration-200 ${collapsed ? "w-17" : "w-60"}`}>
                <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
            </aside>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden flex">
                    <div className="fixed inset-0 bg-zinc-900/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                    <div className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent(true)}</div>
                </div>
            )}
        </>
    );
}
