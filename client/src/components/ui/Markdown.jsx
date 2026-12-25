import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({ content, className = "" }) {
    if (!content) return null;

    return (
        <div className={`markdown-body text-sm text-zinc-200 leading-relaxed ${className}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ children }) => <h1 className="text-lg font-medium text-zinc-100 mt-4 mb-2 pb-1 border-b border-zinc-800">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-base font-medium text-zinc-100 mt-3 mb-1.5">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-sm font-medium text-zinc-100 mt-2 mb-1">{children}</h3>,
                    p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 my-2">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 my-2">{children}</ol>,
                    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                    blockquote: ({ children }) => <blockquote className="border-l-2 border-zinc-700 pl-3.5 my-2 italic text-zinc-400">{children}</blockquote>,
                    code: ({ className: codeClassName, children, ...props }) => {
                        const isBlock = String(children).includes("\n") || codeClassName;
                        if (isBlock) {
                            return (
                                <code className={`block p-3 my-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs font-mono overflow-x-auto leading-normal ${codeClassName || ""}`} {...props}>
                                    {children}
                                </code>
                            );
                        }
                        return (
                            <code className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-200 text-xs font-mono border border-zinc-700/80" {...props}>
                                {children}
                            </code>
                        );
                    },
                    pre: ({ children }) => <div className="my-2">{children}</div>,
                    table: ({ children }) => (
                        <div className="overflow-x-auto my-3 border border-zinc-800 rounded-xl">
                            <table className="min-w-full divide-y divide-zinc-800 text-xs text-left">{children}</table>
                        </div>
                    ),
                    thead: ({ children }) => <thead className="bg-zinc-900 font-medium text-zinc-300">{children}</thead>,
                    tbody: ({ children }) => <tbody className="divide-y divide-zinc-800/60 bg-zinc-950/60">{children}</tbody>,
                    tr: ({ children }) => <tr className="hover:bg-zinc-800/40 transition-colors">{children}</tr>,
                    th: ({ children }) => <th className="px-3 py-2 font-medium">{children}</th>,
                    td: ({ children }) => <td className="px-3 py-2 text-zinc-300">{children}</td>,
                    a: ({ href, children }) => (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300 underline font-medium break-all">
                            {children}
                        </a>
                    ),
                    hr: () => <hr className="my-4 border-zinc-800" />,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
