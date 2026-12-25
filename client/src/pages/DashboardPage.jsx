import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bot, CheckCircle2, Loader2, XCircle, Plus, Play, ArrowRight, MessageSquare, Sparkles, Activity } from "lucide-react";
import toast from "react-hot-toast";
import { AppLayout } from "../components/layout/AppLayout.jsx";
import { Card, CardHeader } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Select, Textarea } from "../components/ui/Input.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { BotAvatar, formatDate } from "../utils/botIcons.jsx";
import {api} from "../services/api.js";

export function DashboardPage() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [bots, setBots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Quick task state
    const [selectedBotId, setSelectedBotId] = useState("");
    const [quickPrompt, setQuickPrompt] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const loadDashboard = async () => {
        try {
            const dashRes = await api.get("/api/tasks/dashboard");
            setData(dashRes);
            const activeBots = dashRes.activeBots || [];
            setBots(activeBots);
            if (!selectedBotId && activeBots.length > 0) {
                setSelectedBotId(activeBots[0]._id);
            }
            setError("");
        } catch (err) {
            setError(err.message || "Failed to load dashboard.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const handleQuickTask = async (e) => {
        e.preventDefault();
        if (!selectedBotId) {
            toast.error("Please select or create a bot first.");
            return;
        }
        if (!quickPrompt.trim()) {
            toast.error("Please enter task instructions.");
            return;
        }
    };

    if (loading) {
        return (
            <AppLayout title="Dashboard" subtitle="Overview of your bots, tasks, and automation.">
                <LoadingState message="Loading workspace..." />
            </AppLayout>
        );
    }

    const stats = data?.stats || {
        totalBots: 0,
        tasksCompleted: 0,
        tasksRunning: 0,
        failedTasks: 0,
        totalTasks: 0,
    };

    const overviewCards = [
        {
            label: "Total Bots",
            value: stats.totalBots,
            icon: Bot,
            color: "text-zinc-200 bg-zinc-800/80 border border-zinc-700/80",
        },
        {
            label: "Tasks Completed",
            value: stats.tasksCompleted,
            icon: CheckCircle2,
            color: "text-zinc-200 bg-zinc-800/80 border border-zinc-700/80",
        },
        {
            label: "Tasks Running",
            value: stats.tasksRunning,
            icon: Loader2,
            color: "text-zinc-200 bg-zinc-800/80 border border-zinc-700/80",
        },
        {
            label: "Failed Tasks",
            value: stats.failedTasks,
            icon: XCircle,
            color: "text-zinc-200 bg-zinc-800/80 border border-zinc-700/80",
        },
    ];

    return (
        <AppLayout
            title="Dashboard"
            subtitle="Your work. Your bots. Your automation."
            actions={
                <div className="flex items-center gap-2">
                    <Link to="/bots/new">
                        <Button variant="outline" size="sm">
                            <Plus className="size-3.5" />
                            Create Bot
                        </Button>
                    </Link>
                    <Link to="/tasks?new=1">
                        <Button size="sm">
                            <Play className="size-3.5" />
                            Create Task
                        </Button>
                    </Link>
                </div>
            }
        >
            {error && <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">{error}</div>}

            {/* Overview Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {overviewCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <Card key={card.label}>
                            <div className=" flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-zinc-400">{card.label}</p>
                                    <p className="text-2xl font-heading font-medium text-zinc-100 mt-1">{card.value}</p>
                                </div>
                                <div className="absolute top-0 right-0">
                                    <div className={`size-10 xl:size-15 rounded-bl-xl rounded-tr-[14px] flex items-center justify-center ${card.color}`}>
                                        <Icon className={`size-5 xl:size-6.5 ${card.label === "Tasks Running" && "animate-spin"}`} strokeWidth={1.5} />
                                    </div>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Task & Recent Tasks */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader title="Quick Task" description="Assign an immediate task to any active bot and watch it execute live." />
                        {bots.length === 0 ? (
                            <div className="mt-4">
                                <EmptyState
                                    icon={Sparkles}
                                    title="Create your first bot to run tasks"
                                    description="Start from a pre-configured template like Research Bot or build a custom bot in 3 steps."
                                    action={
                                        <Link to="/bots/new">
                                            <Button size="sm">
                                                <Plus className="size-3.5" />
                                                Create Bot
                                            </Button>
                                        </Link>
                                    }
                                />
                            </div>
                        ) : (
                            <form onSubmit={handleQuickTask} className="mt-4 space-y-3">
                                <Select label="Assign to Bot" value={selectedBotId} onChange={(e) => setSelectedBotId(e.target.value)}>
                                    {bots.map((b) => (
                                        <option key={b._id} value={b._id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </Select>
                                <Textarea label="Task Instructions" rows={3} placeholder="e.g. Research the top 5 open-source vector databases, compare their features, and generate a downloadable CSV report." value={quickPrompt} onChange={(e) => setQuickPrompt(e.target.value)} />
                                <div className="flex justify-end">
                                    <Button type="submit" loading={submitting}>
                                        <Play className="size-3.5" />
                                        Run Task
                                    </Button>
                                </div>
                            </form>
                        )}
                    </Card>

                    <Card>
                        <CardHeader
                            title="Recent Tasks"
                            description="Latest automation runs across your workspace."
                            action={
                                <Link to="/tasks" className="text-[13px] text-zinc-400 hover:text-zinc-100 inline-flex items-center gap-1">
                                    View all <ArrowRight className="size-3" />
                                </Link>
                            }
                        />
                        <div className="mt-4">
                            {!data?.recentTasks?.length ? (
                                <EmptyState icon={Activity} title="No tasks run yet" description="Your completed, running, and failed tasks will appear here." />
                            ) : (
                                <div className="divide-y divide-zinc-800">
                                    {data.recentTasks.map((task) => (
                                        <Link key={task._id} to={`/tasks/${task._id}`} className="flex items-center justify-between gap-4 py-3 hover:bg-zinc-800/60 -mx-2 px-2 rounded-xl transition-colors">
                                            <div className="min-w-0">
                                                <p className="text-[13px] capitalize text-zinc-100 truncate">{task.title}</p>
                                                <p className="text-xs text-zinc-400 mt-0.5">
                                                    {task.botId?.name || "Bot"} · {formatDate(task.createdAt)}
                                                </p>
                                            </div>
                                            <StatusBadge status={task.status} />
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Right Column: My Bots */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader
                            title="My Bots"
                            description="Recently created agents."
                            action={
                                <Link to="/bots" className="text-[13px] text-zinc-400 hover:text-zinc-100 inline-flex items-center gap-1">
                                    Manage <ArrowRight className="size-3" />
                                </Link>
                            }
                        />
                        <div className="mt-4 space-y-2.5">
                            {!data?.recentBots?.length ? (
                                <p className="text-xs text-zinc-400 py-4 text-center">No bots created yet.</p>
                            ) : (
                                data.recentBots.map((bot) => (
                                    <Link to={`/bots/${bot._id}/chat`} key={bot._id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-zinc-800 bg-zinc-950/60 hover:bg-zinc-800/60 transition-colors">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <BotAvatar name={bot.avatar} className="size-8" />
                                            <div className="min-w-0">
                                                <p className="text-zinc-100 truncate">{bot.name}</p>
                                            </div>
                                        </div>
                                        <button className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg border border-transparent hover:border-zinc-700 transition-colors" title="Chat with bot">
                                            <MessageSquare className="size-3.5" />
                                        </button>
                                    </Link>
                                ))
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
