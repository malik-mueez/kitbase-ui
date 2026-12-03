import type { Control, Values } from "../registry";

const field = "w-full rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export function Controls({ controls, values, onChange }: { controls: Control[]; values: Values; onChange: (name: string, v: string | boolean) => void }) {
  return (
    <div className="space-y-3">
      {controls.map((c) => {
        const label = c.label ?? c.name;
        if (c.type === "boolean")
          return (
            <label key={c.name} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
              <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{label}</span>
              <input type="checkbox" checked={Boolean(values[c.name])} onChange={(e) => onChange(c.name, e.target.checked)} className="size-4 accent-indigo-600" />
            </label>
          );
        return (
          <label key={c.name} className="block space-y-1">
            <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{label}</span>
            {c.type === "select" ? (
              <select value={String(values[c.name])} onChange={(e) => onChange(c.name, e.target.value)} className={field}>
                {c.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input value={String(values[c.name] ?? "")} onChange={(e) => onChange(c.name, e.target.value)} className={field} />
            )}
          </label>
        );
      })}
    </div>
  );
}

export { field as fieldClass };
