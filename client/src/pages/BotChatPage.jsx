import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Send, Trash2, Wrench, Download, FileText, Loader2, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";
import { AppLayout } from "../components/layout/AppLayout.jsx";
import { Button } from "../components/ui/Button.jsx";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { ConfirmDialog } from "../components/ui/Modal.jsx";
import { Markdown } from "../components/ui/Markdown.jsx";
import { BotAvatar, formatBytes } from "../utils/botIcons.jsx";
import { DUMMY_BOTS, DUMMY_CHAT_SESSION } from "../assets/assets.js";

export function BotChatPage() {
    const { botId } = useParams();
    const [bot, setBot] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        async function load() {
            try {
                const res = { bot: DUMMY_BOTS.find((b) => b._id === botId), session: DUMMY_CHAT_SESSION };
                setBot(res.bot);
                setMessages(res.session?.messages || []);
            } catch (err) {
                toast.error(err.message || "Failed to load chat.");
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [botId]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, sending]);

    const handleSend = async (e) => {
        e.preventDefault();
        const text = input.trim();
        if (!text || sending) return;

        setInput("");
        const optimisticUserMsg = {
            _id: `temp-${Date.now()}`,
            role: "user",
            content: text,
            timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, optimisticUserMsg]);
    };

    const handleClear = async () => {
        setMessages([]);
        setShowClearConfirm(false);
        toast.success("Chat history cleared");
    };

    if (loading) {
        return (
            <AppLayout title="Chat with Bot">
                <LoadingState message="Loading conversation..." />
            </AppLayout>
        );
    }

    return (
        <AppLayout
            title={bot ? `Chat with ${bot.name}` : "Chat"}
            subtitle="Same tool-calling engine as Tasks"
            actions={
                <div className="flex items-center gap-2">
                    <Link to="/bots">
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="size-3.5" />
                            Bots
                        </Button>
                    </Link>
                    {messages.length > 0 && (
                        <Button variant="outline" size="sm" onClick={() => setShowClearConfirm(true)}>
                            <Trash2 className="size-3.5" />
                            Clear
                        </Button>
                    )}
                </div>
            }
        >
            <div className=" mx-auto flex flex-col h-[calc(100vh-10rem)] overflow-hidden">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                    {messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center">
                            <EmptyState icon={MessageSquare} title={`Start chatting with ${bot?.name || "your bot"}`} description="" />
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <div key={msg._id || idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${msg.role === "user" ? "bg-zinc-800 text-zinc-100 border border-zinc-700/70" : "bg-zinc-900 border border-zinc-800 text-zinc-100"}`}>
                                    {msg.role === "assistant" && (
                                        <div className="flex items-center gap-1.5 mb-1.5 text-xs font-semibold text-zinc-400">
                                            <BotAvatar name={bot?.avatar} className="size-3.5" />
                                            <span>{bot?.name}</span>
                                        </div>
                                    )}

                                    {msg.role === "assistant" ? <Markdown content={msg.content} /> : <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>}

                                    {/* Tool Execution Activity */}
                                    {msg.toolCalls?.length > 0 && (
                                        <div className="mt-3 pt-2.5 border-t border-zinc-800 space-y-1">
                                            {msg.toolCalls.map((tc, tIdx) => (
                                                <div key={tIdx} className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                                                    <Wrench className="size-3 shrink-0" />
                                                    <span className="font-medium text-zinc-200">{tc.toolName}:</span>
                                                    <span className="truncate">{tc.summary}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Generated Files */}
                                    {msg.generatedFiles?.length > 0 && (
                                        <div className="mt-3 pt-2.5 border-t border-zinc-800 space-y-2">
                                            {msg.generatedFiles.map((file) => {
                                                const isImage = /^(png|jpe?g|webp|gif)$/i.test(file.format || file.name?.split(".").pop() || "");
                                                return (
                                                    <div key={file.fileId} className="space-y-2">
                                                        {isImage && <img src={file.previewUrl || "/character_9.png"} alt={file.name} className="max-h-64 rounded-xl border border-zinc-800 object-contain bg-zinc-950" />}
                                                        <a href={file.previewUrl || "#"} download={file.name} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 hover:bg-zinc-800/70 text-xs transition">
                                                            <span className="flex items-center gap-2 truncate font-medium text-zinc-200">
                                                                <FileText className="size-3.5 text-zinc-400" />
                                                                {file.name} ({formatBytes(file.size)})
                                                            </span>
                                                            <Download className="size-3.5 text-zinc-400 shrink-0" />
                                                        </a>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}

                    {sending && (
                        <div className="flex justify-start">
                            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3 text-xs text-zinc-400 flex items-center gap-2">
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>{bot?.name} is thinking ...</span>
                            </div>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Composer */}
                <form onSubmit={handleSend} className="p-3 border-t border-zinc-800 bg-zinc-900/60 flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={`Message ${bot?.name || "bot"}...`}
                        disabled={sending}
                        className="flex-1 h-10 px-3.5 text-sm bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 rounded-xl focus:outline-none focus:border-zinc-600"
                    />
                    <Button type="submit" disabled={!input.trim() || sending}>
                        <Send className="size-4" />
                        Send
                    </Button>
                </form>
            </div>

            <ConfirmDialog open={showClearConfirm} onClose={() => setShowClearConfirm(false)} onConfirm={handleClear} title="Clear Chat History" description="Remove all messages from this chat session?" confirmLabel="Clear Chat" />
        </AppLayout>
    );
}
