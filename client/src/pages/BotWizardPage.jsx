import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import toast from "react-hot-toast";
import { AppLayout } from "../components/layout/AppLayout.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Input, Textarea } from "../components/ui/Input.jsx";
import { BOT_AVATAR_OPTIONS, BotAvatar } from "../utils/botIcons.jsx";
import { BOT_TEMPLATES } from "../utils/botTemplates.js";
import { api } from "../services/api.js";

const DEFAULT_FORM = {
    name: "",
    description: "",
    avatar: "/character_1.png",
    instructions: "",
    enabledTools: {
        webSearch: true,
        browserAutomation: false,
        apiRequests: false,
        reportGeneration: true,
        imageGeneration: false,
    },
    templateId: "",
};

const CAPABILITY_ITEMS = [
    {
        key: "webSearch",
        label: "Web Search",
        desc: "Search the web for articles, facts, and source URLs.",
    },
    {
        key: "browserAutomation",
        label: "Browser Automation",
        desc: "Open websites and extract readable text content.",
    },
    {
        key: "apiRequests",
        label: "API Requests",
        desc: "Execute approved HTTP GET/POST/PUT/PATCH/DELETE requests.",
    },
    {
        key: "reportGeneration",
        label: "Report Generation",
        desc: "Create downloadable CSV, TXT, and JSON reports.",
    },
    {
        key: "imageGeneration",
        label: "Image Generation",
        desc: "Generate images with OpenRouter multimodal AI.",
    },
];

export function BotWizardPage() {
    const [searchParams] = useSearchParams();
    const templateParam = searchParams.get("template");
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [form, setForm] = useState(DEFAULT_FORM);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (templateParam) {
            const found = BOT_TEMPLATES.find((t) => t.id === templateParam);
            if (found) {
                setForm({
                    ...DEFAULT_FORM,
                    ...found,
                    templateId: found.id,
                });
            }
        }
    }, [templateParam]);

    const applyTemplate = (tpl) => {
        setForm({
            ...DEFAULT_FORM,
            ...tpl,
            templateId: tpl.id,
        });
        toast.success(`Loaded "${tpl.name}" template`);
    };

    const handleNext = () => {
        if (step === 1 && !form.name.trim()) {
            toast.error("Please enter a bot name.");
            return;
        }
        setStep(2);
    };

    const handleSave = async () => {
        if (!form.name.trim()) {
            toast.error("Bot name is required.");
            setStep(1);
            return;
        }
        setSaving(true);
        try {
            await api.post("/api/bots", { ...form });
            toast.success("Bot Created!");
            navigate("/bots");
        } catch (err) {
            toast.error(err.message || "Failed To Save Bot.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <AppLayout
            title="Create New Bot"
            subtitle="Configure your AI agent in two simple steps."
            actions={
                <Button variant="outline" size="sm" onClick={() => navigate("/bots")}>
                    <ArrowLeft className="size-3.5" />
                    Back to Bots
                </Button>
            }
        >
            <div className="max-w-3xl mx-auto space-y-6">
                {/* Template Quick-Select */}
                {BOT_TEMPLATES.length > 0 && (
                    <Card>
                        <h2 className="text-xs mb-4 uppercase text-zinc-400">Start from a Template</h2>
                        <div className="flex flex-wrap gap-2">
                            {BOT_TEMPLATES.map((tpl) => (
                                <button
                                    key={tpl.id}
                                    type="button"
                                    onClick={() => applyTemplate(tpl)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] border transition-colors cursor-pointer ${form.templateId === tpl.id ? "bg-blue-500/15 border-blue-500/40 text-blue-300" : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:bg-zinc-800"}`}
                                >
                                    <BotAvatar name={tpl.avatar} className="size-5.5" />
                                    <span>{tpl.name}</span>
                                </button>
                            ))}
                        </div>
                    </Card>
                )}

                {/* Stepper */}
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { num: 1, title: "Basic Information" },
                        { num: 2, title: "Capabilities & Review" },
                    ].map((s) => (
                        <button
                            key={s.num}
                            type="button"
                            onClick={() => {
                                if (s.num < step || form.name.trim()) setStep(s.num);
                            }}
                            className={`flex items-center gap-2.5 p-3 rounded-full border text-left transition-colors cursor-pointer ${step === s.num ? "bg-zinc-900 border-blue-500 text-zinc-100" : step > s.num ? "bg-zinc-900 border-zinc-700 text-zinc-300" : "bg-zinc-950/50 border-zinc-800/80 text-zinc-500"}`}
                        >
                            <span className={`size-5.5 rounded-full text-[13px] flex items-center justify-center shrink-0 ${step === s.num ? "bg-blue-600 text-white" : step > s.num ? "bg-blue-500/20 text-blue-400" : "bg-zinc-800 text-zinc-400"}`}>
                                {step > s.num ? <Check className="size-3.5" /> : s.num}
                            </span>
                            <span className="text-[13px] truncate">{s.title}</span>
                        </button>
                    ))}
                </div>

                {/* Step Content */}
                <Card>
                    {step === 1 && (
                        <div className="space-y-4">
                            <Input label="Bot Name *" placeholder="e.g. Market Research Bot" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            <Input label="Description" placeholder="What does this bot specialize in?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

                            <div>
                                <label className="block text-[13px] text-zinc-300 mb-2">Avatar Character</label>
                                <div className="flex flex-wrap gap-2.5">
                                    {BOT_AVATAR_OPTIONS.map(({ id: iconId, label, image }) => (
                                        <button
                                            key={iconId}
                                            type="button"
                                            onClick={() => setForm({ ...form, avatar: iconId })}
                                            title={label}
                                            className={`size-16 rounded-full border p-1.5 flex items-center justify-center transition-all cursor-pointer ${form.avatar === iconId ? "bg-blue-500/15 border-blue-500/50" : "bg-zinc-950/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800"}`}
                                        >
                                            <img src={image} alt={label} className="size-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <Textarea label="Custom System Instructions" rows={6} placeholder="Define how the bot should behave, research, format outputs, and cite sources..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} />
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-[13px] text-zinc-300 mb-3">Enabled Capabilities</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {CAPABILITY_ITEMS.map((item) => {
                                        const checked = Boolean(form.enabledTools[item.key]);
                                        return (
                                            <label key={item.key} className={`flex items-start gap-3 p-3.5 border cursor-pointer transition-colors rounded-xl ${checked ? "bg-zinc-800/80 border-zinc-600" : "bg-zinc-950/50 border-zinc-800 hover:bg-zinc-800/40"}`}>
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={(e) =>
                                                        setForm({
                                                            ...form,
                                                            enabledTools: {
                                                                ...form.enabledTools,
                                                                [item.key]: e.target.checked,
                                                            },
                                                        })
                                                    }
                                                    className="mt-0.5 accent-blue-500"
                                                />
                                                <div>
                                                    <p className="text-xs font-medium text-zinc-200">{item.label}</p>
                                                    <p className="text-[11px] text-zinc-400 mt-0.5">{item.desc}</p>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Clear Summary Before Saving */}
                            <div className="p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 space-y-2">
                                <h4 className="text-[13px] text-zinc-300">Bot Summary</h4>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div>
                                        <span className="text-zinc-400">Name:</span> <span className="font-medium text-zinc-100">{form.name}</span>
                                    </div>
                                    <div>
                                        <span className="text-zinc-400">Tools Enabled:</span> <span className="font-medium text-zinc-100">{Object.values(form.enabledTools).filter(Boolean).length} of 5</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Footer */}
                    <div className="flex items-center justify-between mt-6 pt-4 border-t border-zinc-800">
                        <Button variant="outline" onClick={() => (step === 1 ? navigate("/bots") : setStep(1))}>
                            {step === 1 ? "Cancel" : "Previous"}
                        </Button>

                        {step === 1 ? (
                            <Button onClick={handleNext}>
                                Next Step
                                <ArrowRight className="size-3.5" />
                            </Button>
                        ) : (
                            <Button onClick={handleSave} loading={saving}>
                                <Check className="size-3.5" />
                                Create Bot
                            </Button>
                        )}
                    </div>
                </Card>
            </div>
        </AppLayout>
    );
}
