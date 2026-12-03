import { useState, type ReactNode } from "react";
import { cn } from "../utils/cn";

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  variant?: "underline" | "pills";
  fullWidth?: boolean;
  className?: string;
}

export function Tabs({ items, defaultValue, variant = "underline", fullWidth = false, className }: TabsProps) {
  const [active, setActive] = useState(defaultValue ?? items[0]?.value);
  const current = items.find((i) => i.value === active);

  return (
    <div className={cn("w-full", className)}>
      <div
        role="tablist"
        className={cn(
          "flex gap-1 overflow-x-auto",
          variant === "underline" ? "border-b border-zinc-200 dark:border-zinc-800" : "rounded-[var(--ui-radius)] bg-zinc-100 p-1 dark:bg-zinc-800",
        )}
      >
        {items.map((item) => {
          const on = item.value === active;
          return (
            <button
              key={item.value}
              role="tab"
              aria-selected={on}
              onClick={() => setActive(item.value)}
              className={cn(
                "px-3 py-2 text-sm font-medium whitespace-nowrap transition",
                fullWidth && "flex-1",
                variant === "underline"
                  ? cn("-mb-px border-b-2", on ? "border-primary text-primary" : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200")
                  : cn("rounded-[calc(var(--ui-radius)*0.75)]", on ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-950 dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"),
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-4 text-sm text-zinc-700 dark:text-zinc-300">
        {current?.content}
      </div>
    </div>
  );
}
