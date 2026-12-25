import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Bot as BotIcon, MessageSquare, Play, MoreVertical, Trash2 } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { Dropdown } from "../components/ui/Dropdown.jsx";
import { ConfirmDialog, Modal } from "../components/ui/Modal.jsx";
import { BotAvatar } from "../utils/botIcons.jsx";
import { api } from "../services/api.js";
import toast from "react-hot-toast";


export function BotsPage() {
    const navigate = useNavigate();
    const [bots, setBots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [detailBot, setDetailBot] = useState(null);

    const loadData = async () => {
        try {
            const botsRes = await api.get("/api/bots");
            setBots(botsRes.bots || []);
        } catch (err) {
            toast.error(err.message || "Failed to load bots.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDelete = async () => {
        if (!deleteTarget) return;
    };

    const capabilityLabels = (tools = {}) => {
        const list = [];
        if (tools.webSearch) list.push("Web Search");
        if (tools.browserAutomation) list.push("Browser");
        if (tools.apiRequests) list.push("API");
        if (tools.reportGeneration) list.push("Reports");
        if (tools.imageGeneration) list.push("Image Gen");
        return list;
    };

    return (
        <AppLayout
            title="My Bots"
            subtitle="Create, configure, and manage your AI agents."
            actions={
                <Link to="/bots/new">
                    <Button size="sm">
                        <Plus className="size-3.5" />
                        Create Bot
                    </Button>
                </Link>
            }
        >
            {loading ? (
                <LoadingState message="Loading your bots..." />
            ) : (
                <div className="space-y-8">
                    {bots.length === 0 ? (
                        <EmptyState
                            icon={BotIcon}
                            title="No bots yet"
                            description="Create a custom bot from scratch or pick one of the ready-to-use templates below."
                            action={
                                <Link to="/bots/new">
                                    <Button>
                                        <Plus className="size-3.5" />
                                        Create your first bot
                                    </Button>
                                </Link>
                            }
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {bots.map((bot) => (
                                <Card key={bot._id} className="flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div onClick={() => setDetailBot(bot)} className="flex items-center gap-3 min-w-0 cursor-pointer">
                                                <BotAvatar name={bot.avatar} className="size-12 shrink-0" />
                                                <div className="min-w-0">
                                                    <h3 className="text-lg text-zinc-100 truncate hover:underline">{bot.name}</h3>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-2 shrink-0">
                                                <Dropdown
                                                    trigger={
                                                        <button className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition cursor-pointer">
                                                            <MoreVertical className="size-4" />
                                                        </button>
                                                    }
                                                    items={[
                                                        {
                                                            label: "View details",
                                                            icon: BotIcon,
                                                            onClick: () => setDetailBot(bot),
                                                        },
                                                        {
                                                            label: "Delete",
                                                            icon: Trash2,
                                                            danger: true,
                                                            onClick: () => setDeleteTarget(bot),
                                                        },
                                                    ]}
                                                />
                                            </div>
                                        </div>

                                        <p className="text-xs text-zinc-400 mt-3 line-clamp-2 min-h-8 leading-relaxed">{bot.description || "No description provided."}</p>

                                        <div className="flex flex-wrap gap-1.5 mt-3">
                                            {capabilityLabels(bot.enabledTools).map((cap) => (
                                                <span key={cap} className="px-2 py-0.5 text-[11px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700/60 rounded-md">
                                                    {cap}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 mt-5 pt-3 border-t border-zinc-800">
                                        <Link to={`/bots/${bot._id}/chat`} className="flex-1">
                                            <Button variant="outline" size="sm" className="w-full">
                                                <MessageSquare className="size-3.5" />
                                                Chat
                                            </Button>
                                        </Link>
                                        <Link to={`/tasks?new=1&botId=${bot._id}`} className="flex-1">
                                            <Button size="sm" className="w-full">
                                                <Play className="size-3.5" />
                                                Run Task
                                            </Button>
                                        </Link>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                loading={deleting}
                title="Delete Bot"
                description={`Are you sure you want to delete "${deleteTarget?.name}"? Existing task history will remain, but this bot cannot be recovered.`}
                confirmLabel="Delete Bot"
            />

            <Modal open={Boolean(detailBot)} onClose={() => setDetailBot(null)} title={detailBot?.name || "Bot Details"} description={detailBot?.description}>
                {detailBot && (
                    <div className="space-y-4 text-xs">
                        <div>
                            <p className="text-sm text-zinc-200 mb-2">System Instructions</p>
                            <pre className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl whitespace-pre-wrap font-sans text-zinc-300 leading-relaxed">{detailBot.instructions || "No custom instructions."}</pre>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                size="sm"
                                onClick={() => {
                                    const id = detailBot._id;
                                    setDetailBot(null);
                                    navigate(`/tasks?new=1&botId=${id}`);
                                }}
                            >
                                Start Task
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </AppLayout>
    );
}
