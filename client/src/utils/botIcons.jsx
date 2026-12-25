export const BOT_AVATAR_OPTIONS = [
    { id: "/character_1.png", label: "Character 1", image: "/character_1.png" },
    { id: "/character_2.png", label: "Character 2", image: "/character_2.png" },
    { id: "/character_3.png", label: "Character 3", image: "/character_3.png" },
    { id: "/character_4.png", label: "Character 4", image: "/character_4.png" },
    { id: "/character_5.png", label: "Character 5", image: "/character_5.png" },
    { id: "/character_6.png", label: "Character 6", image: "/character_6.png" },
    { id: "/character_7.png", label: "Character 7", image: "/character_7.png" },
    { id: "/character_8.png", label: "Character 8", image: "/character_8.png" },
    { id: "/character_9.png", label: "Character 9", image: "/character_9.png" },
];

// Fallback map for legacy icon names stored in older bot records
const LEGACY_AVATAR_MAP = {
    Bot: "/character_1.png",
    Search: "/character_1.png",
    Megaphone: "/character_2.png",
    BarChart3: "/character_3.png",
    Code2: "/character_4.png",
    Sparkles: "/character_5.png",
    FileText: "/character_6.png",
    Globe: "/character_7.png",
    Cpu: "/character_8.png",
    Briefcase: "/character_9.png",
};

export function BotAvatar({ name = "/character_1.png", className = "size-5", alt = "Bot Avatar" }) {
    const src = name?.startsWith("/") || name?.startsWith("http") ? name : LEGACY_AVATAR_MAP[name] || "/character_1.png";

    return (
        <img
            src={src}
            alt={alt}
            className={`${className} object-cover rounded-full select-none shrink-0`}
            onError={(e) => {
                e.currentTarget.style.display = "none";
            }}
        />
    );
}

export function formatDate(value) {
    if (!value) return "—";
    return new Date(value).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDuration(ms) {
    if (!ms || ms < 0) return "—";
    if (ms < 1000) return `${ms}ms`;
    const sec = Math.round(ms / 1000);
    if (sec < 60) return `${sec}s`;
    const min = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${min}m ${rem}s`;
}
