import { type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../dashboard/icons";
import type { PortalSidebarVariant } from "../dashboard/PortalSidebar";
import type { AdminLayout } from "./Dashboards";

/* Theme customizer for the admin shell: layout, theme preset, colour scheme, width, topbar, sidebar size. */

export interface AdminPreset { label: string; primary: string; sidebar: PortalSidebarVariant; radius: string; font: string; bg?: string }
const POPPINS = '"Poppins", "Inter", sans-serif';
const INTER = '"Inter", sans-serif';
export const adminPresets = {
  default: { label: "Default", primary: "#155dfc", sidebar: "navy", radius: "6px", font: POPPINS },
  saas: { label: "SaaS", primary: "#6d28d9", sidebar: "brand", radius: "10px", font: POPPINS, bg: "#f7f5ff" },
  corporate: { label: "Corporate", primary: "#ea580c", sidebar: "light", radius: "3px", font: INTER, bg: "#fbf8f4" },
  galaxy: { label: "Galaxy", primary: "#8b5cf6", sidebar: "aurora", radius: "14px", font: POPPINS, bg: "#f5f3ff" },
  material: { label: "Material", primary: "#0d9488", sidebar: "midnight", radius: "4px", font: INTER },
  creative: { label: "Creative", primary: "#db2777", sidebar: "light", radius: "18px", font: POPPINS, bg: "#fdf2f8" },
  minimal: { label: "Minimal", primary: "#18181b", sidebar: "light", radius: "4px", font: INTER, bg: "#fafafa" },
  modern: { label: "Modern", primary: "#2563eb", sidebar: "midnight", radius: "10px", font: POPPINS, bg: "#f1f5f9" },
  interactive: { label: "Interactive", primary: "#059669", sidebar: "brand", radius: "8px", font: POPPINS, bg: "#f0fdf4" },
  classic: { label: "Classic", primary: "#1d4ed8", sidebar: "navy", radius: "2px", font: INTER, bg: "#f1f5f9" },
  vintage: { label: "Vintage", primary: "#a16207", sidebar: "light", radius: "6px", font: '"Playfair Display", Georgia, serif', bg: "#fbf7ef" },
} satisfies Record<string, AdminPreset>;
export type AdminPresetName = keyof typeof adminPresets;

export interface AdminSettings {
  layout: AdminLayout;
  preset: AdminPresetName;
  scheme: "light" | "dark";
  width: "fluid" | "boxed";
  topbar: "light" | "dark" | "brand";
  sidebarSize: "default" | "compact" | "icon";
  sidebarUser: boolean;
}
export const defaultAdminSettings: AdminSettings = { layout: "floating", preset: "default", scheme: "light", width: "fluid", topbar: "light", sidebarSize: "default", sidebarUser: true };

const SIDEBAR_SWATCH: Record<PortalSidebarVariant, string> = { navy: "#003366", midnight: "#0d1626", light: "#ffffff", brand: "", aurora: "linear-gradient(180deg,#0b1f4d,#3b0764)" };

/** Mini wireframe of a dashboard, drawn with divs */
function Thumb({ sidebar = "#003366", primary = "#155dfc", layout = "classic", dark = false, boxed = false, topbar }: { sidebar?: string; primary?: string; layout?: AdminLayout; dark?: boolean; boxed?: boolean; topbar?: string }) {
  const bg = dark ? "#0b1220" : "#f4f6fa";
  const card = dark ? "#1b2433" : "#fff";
  const side = layout === "horizontal" ? null : layout === "twoColumn"
    ? <><span className="w-2.5" style={{ background: sidebar || primary }} /><span className="w-5 border-r border-black/5" style={{ background: card }} /></>
    : <span className={cn(layout === "floating" ? "m-1 rounded-sm" : "", layout === "rail" ? "w-3" : "w-7")} style={{ background: sidebar || primary, border: sidebar === "#ffffff" ? "1px solid #e4e9f2" : undefined }} />;
  return (
    <span className={cn("flex h-full w-full overflow-hidden", boxed && "px-2")} style={{ background: boxed ? "#d4d4d8" : bg }}>
      <span className="flex w-full" style={{ background: bg }}>
        {side}
        <span className="flex flex-1 flex-col gap-1 p-1">
          <span className="h-2 rounded-[1px]" style={{ background: topbar ?? card }} />
          {layout === "horizontal" && <span className="h-1.5 rounded-[1px]" style={{ background: sidebar || primary }} />}
          <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-3 flex-1 rounded-[1px]" style={{ background: card }} />)}</span>
          <span className="flex flex-1 items-end gap-[2px] rounded-[1px] p-1" style={{ background: card }}>{[5, 8, 6, 10, 7, 9].map((h, i) => <span key={i} className="flex-1 rounded-[1px]" style={{ height: h * 1.6, background: primary, opacity: 0.5 + i * 0.08 }} />)}</span>
        </span>
      </span>
    </span>
  );
}

function Option({ active, label, onClick, children, wide }: { active: boolean; label: string; onClick: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className="group text-center">
      <span className={cn("relative block overflow-hidden rounded-lg border-2 transition", wide ? "h-20" : "h-14", active ? "border-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--ui-primary)_20%,transparent)]" : "border-zinc-200 group-hover:border-zinc-400 dark:border-zinc-700")}>
        {children}
        {active && <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-white"><Icon name="check" size={10} strokeWidth={3} /></span>}
      </span>
      <span className={cn("mt-1.5 block text-xs", active ? "font-semibold text-zinc-900 dark:text-white" : "text-zinc-500")}>{label}</span>
    </button>
  );
}

function Group({ title, hint, children, cols = 3 }: { title: string; hint: string; children: ReactNode; cols?: 2 | 3 }) {
  return (
    <section className="border-b border-zinc-100 px-5 py-5 dark:border-zinc-800">
      <h3 className="text-xs font-bold tracking-wide text-zinc-900 uppercase dark:text-white">{title}</h3>
      <p className="mt-0.5 mb-3 text-xs text-zinc-500">{hint}</p>
      <div className={cn("grid gap-3", cols === 2 ? "grid-cols-2" : "grid-cols-3")}>{children}</div>
    </section>
  );
}

export interface ThemeCustomizerProps {
  open: boolean;
  onClose: () => void;
  value: AdminSettings;
  onChange: (next: AdminSettings) => void;
  /** Extra block at the top (e.g. a dashboard picker) */
  extra?: ReactNode;
  className?: string;
}

/** Right-side drawer with live layout and theme settings for AdminShell / DashboardTemplate. */
export function ThemeCustomizer({ open, onClose, value, onChange, extra, className }: ThemeCustomizerProps) {
  const set = <K extends keyof AdminSettings>(k: K, v: AdminSettings[K]) => onChange({ ...value, [k]: v });
  const p = adminPresets[value.preset];
  const sb = SIDEBAR_SWATCH[p.sidebar] || p.primary;
  const dark = value.scheme === "dark";
  return (
    <div className={cn("fixed inset-0 z-[60]", !open && "pointer-events-none", className)} aria-hidden={!open}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-zinc-950/30 transition-opacity duration-300", open ? "opacity-100" : "opacity-0")} />
      <aside role="dialog" aria-label="Theme customizer" className={cn("absolute inset-y-0 right-0 flex w-[320px] max-w-[90vw] flex-col bg-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] dark:bg-zinc-900", open ? "translate-x-0" : "translate-x-full")}>
        <header className="flex items-center justify-between bg-[#003366] px-5 py-4 text-white">
          <span className="flex items-center gap-2 font-semibold"><Icon name="settings" size={18} className="animate-[spin_6s_linear_infinite]" />Theme Customizer</span>
          <button type="button" onClick={onClose} aria-label="Close customizer" className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white"><Icon name="x" size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {extra}
          <Group title="Layout" hint="Choose your layout">
            {([["classic", "Vertical"], ["horizontal", "Horizontal"], ["twoColumn", "Two Column"], ["floating", "Semi Box"], ["rail", "Icon Rail"]] as [AdminLayout, string][]).map(([l, label]) => (
              <Option key={l} label={label} active={value.layout === l} onClick={() => set("layout", l)}><Thumb layout={l} sidebar={sb} primary={p.primary} dark={dark} /></Option>
            ))}
          </Group>
          <section className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
              <span className="relative inline-flex">
                <input type="checkbox" checked={value.sidebarUser} onChange={(e) => set("sidebarUser", e.target.checked)} className="peer sr-only" />
                <span className="h-5 w-9 rounded-full bg-zinc-300 transition peer-checked:bg-primary dark:bg-zinc-700" />
                <span className="absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
              </span>
              Sidebar user profile
            </label>
          </section>
          <Group title="Theme" hint="Choose your suitable theme" cols={2}>
            {(Object.keys(adminPresets) as AdminPresetName[]).map((k) => {
              const t = adminPresets[k];
              return <Option key={k} wide label={t.label} active={value.preset === k} onClick={() => set("preset", k)}><Thumb sidebar={SIDEBAR_SWATCH[t.sidebar] || t.primary} primary={t.primary} dark={dark} /></Option>;
            })}
          </Group>
          <Group title="Color scheme" hint="Choose light or dark scheme">
            {(["light", "dark"] as const).map((s) => <Option key={s} label={s === "light" ? "Light" : "Dark"} active={value.scheme === s} onClick={() => set("scheme", s)}><Thumb sidebar={sb} primary={p.primary} dark={s === "dark"} /></Option>)}
          </Group>
          <Group title="Layout width" hint="Choose fluid or boxed layout">
            {(["fluid", "boxed"] as const).map((w) => <Option key={w} label={w === "fluid" ? "Fluid" : "Boxed"} active={value.width === w} onClick={() => set("width", w)}><Thumb sidebar={sb} primary={p.primary} dark={dark} boxed={w === "boxed"} /></Option>)}
          </Group>
          <Group title="Topbar color" hint="Choose topbar colour">
            {([["light", "Light", "#ffffff"], ["dark", "Dark", "#0f172a"], ["brand", "Brand", p.primary]] as const).map(([t, label, c]) => <Option key={t} label={label} active={value.topbar === t} onClick={() => set("topbar", t)}><Thumb sidebar={sb} primary={p.primary} dark={dark} topbar={c} /></Option>)}
          </Group>
          <Group title="Sidebar size" hint="Choose a size of sidebar">
            {([["default", "Default"], ["compact", "Compact"], ["icon", "Small Icon"]] as const).map(([s, label]) => <Option key={s} label={label} active={value.sidebarSize === s} onClick={() => set("sidebarSize", s)}><Thumb sidebar={sb} primary={p.primary} dark={dark} layout={s === "icon" ? "rail" : "classic"} /></Option>)}
          </Group>
        </div>
        <footer className="grid grid-cols-2 gap-2 border-t border-zinc-100 p-4 dark:border-zinc-800">
          <button type="button" onClick={() => onChange(defaultAdminSettings)} className="h-10 rounded-[var(--ui-radius)] bg-zinc-100 text-sm font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200">Reset</button>
          <button type="button" onClick={onClose} className="h-10 rounded-[var(--ui-radius)] bg-primary text-sm font-semibold text-white hover:bg-[var(--ui-primary-hover)]">Done</button>
        </footer>
      </aside>
    </div>
  );
}
