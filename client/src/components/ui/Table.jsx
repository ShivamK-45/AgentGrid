export function Table({ columns, data, keyField = "_id", onRowClick }) {
    return (
        <div className="bg-zinc-900 border border-zinc-800/90 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-zinc-800 bg-zinc-950/60">
                            {columns.map((col) => (
                                <th key={col.key} className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 ${col.className || ""}`}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                        {data.map((row) => (
                            <tr key={row[keyField]} onClick={() => onRowClick?.(row)} className={`transition-colors ${onRowClick ? "hover:bg-zinc-800/50 cursor-pointer" : ""}`}>
                                {columns.map((col) => (
                                    <td key={col.key} className={`px-4 py-3 text-sm text-zinc-300 ${col.cellClassName || ""}`}>
                                        {col.render ? col.render(row) : row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
