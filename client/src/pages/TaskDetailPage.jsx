import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Ban, RotateCcw, Download, CheckCircle2, XCircle, Loader2, Wrench, Globe, FileText, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { AppLayout } from "../components/layout/AppLayout.jsx";
import { Card, CardHeader } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { Markdown } from "../components/ui/Markdown.jsx";
import { BotAvatar, formatBytes, formatDate, formatDuration } from "../utils/botIcons.jsx";
import { api } from "../services/api.js";

export function TaskDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [acting, setActing] = useState(false);

    const fetchTask = useCallback(async () => {
        try {
            const res = await api.get(`/api/tasks/${id}`);
            setTask(res.task);
        } catch (err) {
            toast.error(err.message || "Task not found.");
            navigate("/tasks");
        } finally {
            setLoading(false);
        }
    }, [id, navigate]);

    useEffect(() => {
        fetchTask();
    }, [fetchTask]);

    // Poll task updates while task is active
    useEffect(() => {
        if (!task) return;
        const isActive = ["pending", "running"].includes(task.status);
        if (!isActive) return;

        const interval = setInterval(() => {
            fetchTask();
        }, 2000);

        return () => clearInterval(interval);
    }, [task?.status, fetchTask]);

    const handleCancel = async () => {
        setActing(true);
        try {
            await api.post(`/api/tasks/${id}/cancel`);
            toast.success("Task Cancelled");
            await fetchTask();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setActing(false);
        }
    };

    const handleRetry = async () => {
        setActing(true);
        try {
            await api.post(`/api/tasks/${id}/retry`);
            toast.success("Task Restarted");
            await fetchTask();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setActing(false);
        }
    };

    if (loading || !task) {
        return (
            <AppLayout title="Task Details">
                <LoadingState message="Loading task details..." />
            </AppLayout>
        );
    }

    const latestLog = task.executionLogs?.[task.executionLogs.length - 1];
    const isRunning = ["pending", "running"].includes(task.status);

    return (
        <AppLayout
            title={task.title}
            subtitle={`Assigned to ${task.botId?.name || "Bot"} · Created ${formatDate(task.createdAt)}`}
            actions={
                <div className="flex items-center gap-2">
                    <Link to="/tasks">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="size-3.5" />
                            Back
                        </Button>
                    </Link>
                    {["pending", "running"].includes(task.status) && (
                        <Button variant="danger" size="sm" onClick={handleCancel} loading={acting}>
                            <Ban className="size-3.5" />
                            Cancel
                        </Button>
                    )}
                    {["failed", "cancelled"].includes(task.status) && (
                        <Button size="sm" onClick={handleRetry} loading={acting}>
                            <RotateCcw className="size-3.5" />
                            Retry
                        </Button>
                    )}
                </div>
            }
        >
            <div className="space-y-6">
                {/* Live Progress Banner */}

                {isRunning && (
                    <div className="relative overflow-hidden p-4 rounded-[14px] border border-blue-500/30 bg-linear-to-br from-blue-950/50 via-zinc-900 to-blue-950/40 flex items-center gap-3">
                        {/* Animated background effects */}
                        <div className="absolute inset-0 pointer-events-none overflow-hidden">
                            {/* Moving light sweep */}
                            <div className="absolute inset-0 bg-linear-to-r from-transparent via-blue-400/10 to-transparent -tranblue-x-full animate-[shimmer_3s_ease-in-out_infinite]" />
                        </div>

                        {/* Content */}
                        <div className="relative z-10 flex items-center gap-3 w-full">
                            <div className="relative shrink-0">
                                <div className="relative size-10 flex items-center justify-center">
                                    <Loader2 className="size-5 text-blue-400 animate-spin" />
                                </div>
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-blue-200">Live Execution in Progress</p>
                                <p className="text-xs text-blue-400 truncate mt-0.5">{latestLog?.message || "Starting agent execution..."}</p>
                            </div>

                            <StatusBadge status={task.status} />
                        </div>
                    </div>
                )}

                {/* Error Banner */}
                {task.status === "failed" && task.error && (
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3">
                        <XCircle className="size-5 text-rose-400 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-rose-200">Task Failed</p>
                            <p className="text-xs text-rose-300 mt-0.5">{task.error}</p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left 2 Columns: Result + Files + Activity Timeline */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Final Result */}
                        {task.finalResult && (
                            <Card>
                                <CardHeader title="Completed Result" description="Delivered output from the bot." />
                                <div className="mt-4 p-4 rounded-xl overflow-hidden">
                                    <Markdown content={task.finalResult} />
                                </div>
                            </Card>
                        )}

                        {/* Generated Files */}
                        {task.generatedFiles?.length > 0 && (
                            <Card>
                                <CardHeader title="Generated Reports & Files" description="Private files generated during this task." />
                                <div className="mt-4 space-y-2">
                                    {task.generatedFiles.map((file) => {
                                        const isImage = /^(png|jpe?g|webp|gif)$/i.test(file.format || file.name?.split(".").pop() || "");
                                        return (
                                            <div key={file.fileId} className="p-3 rounded-xl border border-zinc-800 bg-zinc-950/60 space-y-3">
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <FileText className="size-4 text-zinc-400 shrink-0" />
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-semibold text-zinc-100 truncate">{file.name}</p>
                                                            <p className="text-[11px] text-zinc-400 uppercase">
                                                                {file.format} · {formatBytes(file.size)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <a href={file.previewUrl || "#"} download={file.name}>
                                                        <Button variant="outline" size="sm">
                                                            <Download className="size-3.5" />
                                                            Download
                                                        </Button>
                                                    </a>
                                                </div>
                                                {isImage && <img src={file.previewUrl || "/character_9.png"} alt={file.name} className="max-h-72 rounded-lg border border-zinc-800 object-contain bg-zinc-900" />}
                                            </div>
                                        );
                                    })}
                                </div>
                            </Card>
                        )}

                        {/* Execution Timeline */}
                        <Card>
                            <CardHeader title="Execution Timeline" description="Real-time log of planning, tool calls, and outputs." />
                            <div className="mt-4 space-y-3">
                                {(task.executionLogs || []).map((log, idx) => (
                                    <div key={idx} className="flex items-start gap-3 text-xs">
                                        <div className="mt-0.5 shrink-0">
                                            {log.type === "completed" ? (
                                                <CheckCircle2 className="size-4 text-emerald-400" />
                                            ) : log.type === "failed" || log.type === "tool_error" ? (
                                                <XCircle className="size-4 text-rose-400" />
                                            ) : log.toolName ? (
                                                <Wrench className="size-4 text-zinc-400" />
                                            ) : (
                                                <Clock className="size-4 text-zinc-500" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-medium text-zinc-200">{log.message}</p>
                                                <span className="text-[11px] text-zinc-500 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                            {log.details && <pre className="mt-1 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300 overflow-x-auto max-h-32">{log.details}</pre>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        {/* Browser Activity */}
                        {task.browserActivity?.length > 0 && (
                            <Card>
                                <CardHeader title="Browser Activity" description="Web pages visited and actions performed" />
                                <div className="mt-4 space-y-3">
                                    {task.browserActivity.map((act, idx) => (
                                        <div key={idx} className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-xs space-y-1.5">
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium text-zinc-100 inline-flex items-center gap-1.5">
                                                    <Globe className="size-3.5 text-zinc-400" />
                                                    {act.action}
                                                </span>
                                                <span className="text-[11px] text-zinc-500">{new Date(act.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                            {act.url && <p className="text-zinc-400 truncate">{act.url}</p>}
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        )}
                    </div>

                    {/* Right Column: Task Metadata */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader title="Task Summary" />
                            <div className="mt-4 space-y-3 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-zinc-400">Status</span>
                                    <StatusBadge status={task.status} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-zinc-400">Assigned Bot</span>
                                    <span className="font-medium text-zinc-100 inline-flex items-center gap-1.5">
                                        <BotAvatar name={task.botId?.avatar} className="size-3.5" />
                                        {task.botId?.name || "Bot"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-zinc-400">Started</span>
                                    <span className="text-zinc-300">{formatDate(task.startedAt)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-zinc-400">Completed</span>
                                    <span className="text-zinc-300">{formatDate(task.completedAt)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-zinc-400">Duration</span>
                                    <span className="text-zinc-300">{formatDuration(task.durationMs)}</span>
                                </div>
                            </div>
                        </Card>

                        <Card>
                            <CardHeader title="Instructions" />
                            <p className="mt-3 text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">{task.description}</p>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
