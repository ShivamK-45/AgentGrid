import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Plus, ListChecks, Play, RotateCcw, Ban, Trash2, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { AppLayout } from "../components/layout/AppLayout.jsx";
import { Button } from "../components/ui/Button.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { Table } from "../components/ui/Table.jsx";
import { Modal, ConfirmDialog } from "../components/ui/Modal.jsx";
import { Input, Select, Textarea } from "../components/ui/Input.jsx";
import { BotAvatar, formatDate, formatDuration } from "../utils/botIcons.jsx";
import { useCallback } from "react";
import { api } from "../services/api.js";


const FILTERS = [
    { key: "all", label: "All" },
    { key: "running", label: "Running" },
    { key: "completed", label: "Completed" },
    { key: "failed", label: "Failed" },
];

export function TasksPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [tasks, setTasks] = useState([]);
    const [bots, setBots] = useState([]);
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);

    // Create modal
    const [showCreate, setShowCreate] = useState(searchParams.get("new") === "1");
    const [botId, setBotId] = useState(searchParams.get("botId") || "");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [creating, setCreating] = useState(false);

    // Delete confirm
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadTasks = useCallback(async (statusFilter) => {
        try {
            const tasksRes = await api.get(`/api/tasks?status=${statusFilter}`);
            setTasks(tasksRes.tasks || []);
        } catch (err) {
            toast.error(err.message || "Failed to load tasks.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadTasks(filter);
    }, [filter, loadTasks]);

    useEffect(() => {
        api.get("/api/bots")
            .then((res) => {
                const active = res.bots || [];
                setBots(active);
                setBotId(
                    (curr) => curr || (active.length > 0 ? active[0]._id : ""),
                );
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (searchParams.get("new") === "1") {
            setShowCreate(true);
            if (searchParams.get("botId")) setBotId(searchParams.get("botId"));
        }
    }, [searchParams]);

    const closeCreate = () => {
        setShowCreate(false);
        if (searchParams.has("new") || searchParams.has("botId")) {
            setSearchParams({});
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!botId) {
            toast.error("Please Select An Active Bot.");
            return;
        }
        if (!description.trim()) {
            toast.error("Please Enter Task Instructions.");
            return;
        }
        setCreating(true);
        try {
            const res = await api.post("/api/tasks", {
                botId,
                ...(title.trim() ? { title: title.trim() } : {}),
                description: description.trim(),
            });
            toast.success("Task Started!");
            closeCreate();
            navigate(`/tasks/${res.task._id}`);
        } catch (err) {
            toast.error(err.message || "Failed To Create Task.");
        } finally {
            setCreating(false);
        }
    };

    const handleCancel = async (e, task) => {
        e.stopPropagation();
        try {
            await api.post(`/api/tasks/${task._id}/cancel`);
            toast.success("Task Cancelled");
            loadTasks(filter);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleRetry = async (e, task) => {
        e.stopPropagation();
        try {
            await api.post(`/api/tasks/${task._id}/retry`);
            toast.success("Task Restarted");
            navigate(`/tasks/${task._id}`);
        } catch (err) {
            toast.error(err.message);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await api.delete(`/api/tasks/${deleteTarget._id}`);
            setTasks((prev) => prev.filter((t) => t._id !== deleteTarget._id));
            toast.success("Task Deleted");
            setDeleteTarget(null);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setDeleting(false);
        }
    };


    const columns = [
        {
            key: "title",
            header: "Task",
            render: (row) => (
                <div className="max-w-xs sm:max-w-sm">
                    <p className="text-zinc-100 truncate">{row.title}</p>
                    <p className="text-xs text-zinc-400 truncate">{row.description}</p>
                </div>
            ),
        },
        {
            key: "bot",
            header: "Bot",
            render: (row) => (
                <div className="flex items-center gap-2">
                    <BotAvatar name={row.botId?.avatar} className="size-7" />
                    <span className="text-[13px] text-zinc-300">{row.botId?.name || "Deleted Bot"}</span>
                </div>
            ),
        },
        {
            key: "status",
            header: "Status",
            render: (row) => <StatusBadge status={row.status} />,
        },
        {
            key: "createdAt",
            header: "Created",
            render: (row) => <span className="text-xs text-zinc-400">{formatDate(row.createdAt)}</span>,
        },
        {
            key: "durationMs",
            header: "Duration",
            render: (row) => <span className="text-xs text-zinc-400">{formatDuration(row.durationMs)}</span>,
        },
        {
            key: "actions",
            header: "",
            className: "text-right",
            render: (row) => (
                <div className="flex items-center justify-end gap-1">
                    {["running", "pending"].includes(row.status) && (
                        <button onClick={(e) => handleCancel(e, row)} title="Cancel task" className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-full hover:bg-rose-500/10 transition cursor-pointer">
                            <Ban className="size-3.5" />
                        </button>
                    )}
                    {["failed", "cancelled"].includes(row.status) && (
                        <button onClick={(e) => handleRetry(e, row)} title="Retry task" className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition cursor-pointer">
                            <RotateCcw className="size-3.5" />
                        </button>
                    )}
                    <Link to={`/tasks/${row._id}`} onClick={(e) => e.stopPropagation()} title="View details" className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800 transition">
                        <ExternalLink className="size-3.5" />
                    </Link>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(row);
                        }}
                        title="Delete task"
                        className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-full hover:bg-rose-500/10 transition cursor-pointer"
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <AppLayout
            title="Tasks"
            subtitle="Assign work to your bots and monitor live execution."
            actions={
                <Button size="sm" onClick={() => setShowCreate(true)}>
                    <Plus className="size-3.5" />
                    New Task
                </Button>
            }
        >
            {/* Filters */}
            <div className="flex items-center gap-1.5 mb-5">
                {FILTERS.map((f) => (
                    <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${filter === f.key ? "bg-zinc-100 text-zinc-950" : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:bg-zinc-800 hover:text-zinc-200"}`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <LoadingState message="Loading tasks..." />
            ) : tasks.length === 0 ? (
                <EmptyState
                    icon={ListChecks}
                    title="No tasks found"
                    description={filter === "all" ? "Create a task and assign it to one of your bots to get started." : `No ${filter} tasks right now.`}
                    action={
                        <Button size="sm" onClick={() => setShowCreate(true)}>
                            <Plus className="size-3.5" />
                            Create Task
                        </Button>
                    }
                />
            ) : (
                <Table columns={columns} data={tasks} onRowClick={(row) => navigate(`/tasks/${row._id}`)} />
            )}

            {/* Create Task Modal */}
            <Modal open={showCreate} onClose={closeCreate} title="Create New Task" description="Select a bot and describe what you want it to accomplish.">
                {bots.length === 0 ? (
                    <div className="text-center py-4 space-y-3">
                        <p className="text-xs text-zinc-400">You need at least one bot before creating a task.</p>
                        <Link to="/bots/new">
                            <Button size="sm">Create a Bot</Button>
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleCreateTask} className="space-y-4">
                        <Select label="Assigned Bot *" value={botId} onChange={(e) => setBotId(e.target.value)}>
                            {bots.map((b) => (
                                <option key={b._id} value={b._id}>
                                    {b.name}
                                </option>
                            ))}
                        </Select>

                        <Input label="Task Title (Optional)" placeholder="e.g. Compare AI CRM tools and export CSV" value={title} onChange={(e) => setTitle(e.target.value)} />

                        <Textarea label="Task Instructions *" rows={5} placeholder="Describe the goal, websites or APIs to check, and any report format (CSV, TXT, JSON) you want generated..." value={description} onChange={(e) => setDescription(e.target.value)} required />

                        <div className="flex justify-end gap-2 pt-2">
                            <Button variant="outline" onClick={closeCreate} disabled={creating}>
                                Cancel
                            </Button>
                            <Button type="submit" loading={creating}>
                                <Play className="size-3.5" />
                                Start Execution
                            </Button>
                        </div>
                    </form>
                )}
            </Modal>

            <ConfirmDialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} loading={deleting} title="Delete Task" description={`Delete "${deleteTarget?.title}" and its execution logs?`} confirmLabel="Delete" />
        </AppLayout>
    );
}
