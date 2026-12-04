import { useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { Icon, type IconName } from "../dashboard/icons";
import { StatusTag, type StatusTone } from "../dashboard/Widgets";
import { team } from "./sampleData";

/* App screens: calendar, chat, kanban, email, file manager, settings, notifications and an invoice builder.
   Each is self-contained with sample data; pass your own through props. */

const panel = "rounded-[var(--ui-radius-card)] border border-[var(--ui-border)] bg-[var(--ui-surface)]";
const page = "min-h-[100dvh] bg-[var(--ui-bg-layout)] p-4 font-sans text-[var(--ui-text)] sm:p-6";
const btn = "inline-flex h-9 items-center gap-2 rounded-[var(--ui-radius)] px-3 text-sm font-medium transition";
const primary = cn(btn, "bg-primary text-white hover:bg-[var(--ui-primary-hover)]");
const ghost = cn(btn, "border border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-heading)] hover:bg-[var(--ui-surface-raised)]");
const heading = "font-display font-semibold text-[var(--ui-heading)]";
const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2);
const Avatar = ({ name, size = 9, dot }: { name: string; size?: number; dot?: string }) => (
  <span className="relative flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary" style={{ width: size * 4, height: size * 4 }}>
    {initials(name)}{dot && <span className={cn("absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-[var(--ui-surface)]", dot)} />}
  </span>
);

/* ───────────────────────────── Calendar ───────────────────────────── */

export interface CalendarEvent { id: string; title: string; day: number; color: string; time?: string }
const EVENT_COLORS = ["#155dfc", "#fa8c15", "#10b981", "#a855f7", "#f43f5e"];

export function CalendarApp({ month = new Date(2026, 11, 1), defaultEvents }: { month?: Date; defaultEvents?: CalendarEvent[] }) {
  const [cursor, setCursor] = useState(month);
  const [view, setView] = useState<"month" | "week">("month");
  const [events, setEvents] = useState<CalendarEvent[]>(defaultEvents ?? [
    { id: "1", title: "Brightline call", day: 3, color: EVENT_COLORS[0], time: "10:00" }, { id: "2", title: "Invoice run", day: 8, color: EVENT_COLORS[1], time: "14:00" },
    { id: "3", title: "Team standup", day: 8, color: EVENT_COLORS[2], time: "09:30" }, { id: "4", title: "Container ships", day: 15, color: EVENT_COLORS[3] },
    { id: "5", title: "Q1 planning", day: 22, color: EVENT_COLORS[4], time: "11:00" }, { id: "6", title: "Holiday", day: 25, color: EVENT_COLORS[2] },
  ]);
  const [drag, setDrag] = useState<string | null>(null);
  const y = cursor.getFullYear(), m = cursor.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, i) => i - first + 1);
  const today = new Date();
  const isToday = (d: number) => today.getFullYear() === y && today.getMonth() === m && today.getDate() === d;
  const add = (day: number) => { const title = window.prompt?.("Event title"); if (title) setEvents((e) => [...e, { id: String(Date.now()), title, day, color: EVENT_COLORS[e.length % 5] }]); };
  const weekStart = Math.max(1, (cells.findIndex((d) => d === (today.getMonth() === m ? today.getDate() : 1)) - ((cells.findIndex((d) => d === 1) + 0) % 7)) || 1);
  const shown = view === "week" ? cells.slice(Math.floor((weekStart + first - 1) / 7) * 7, Math.floor((weekStart + first - 1) / 7) * 7 + 7) : cells;

  return (
    <div className={page}>
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <aside className={cn(panel, "space-y-5 p-5")}>
          <button type="button" onClick={() => add(Math.min(days, today.getDate()))} className={cn(primary, "w-full justify-center")}><Icon name="plus" size={16} />Create event</button>
          <div><p className="mb-2 text-xs font-semibold tracking-wide text-[var(--ui-text-secondary)] uppercase">Drag to move</p>
            <ul className="space-y-2">{events.slice(0, 5).map((e) => <li key={e.id} className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-full" style={{ background: e.color }} />{e.title}<span className="ml-auto text-xs text-[var(--ui-text-secondary)]">{e.day}</span></li>)}</ul></div>
        </aside>
        <section className={cn(panel, "overflow-hidden")}>
          <header className="flex flex-wrap items-center gap-3 border-b border-[var(--ui-border)] p-4">
            <div className="flex gap-1"><button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))} className={ghost}><Icon name="chevronLeft" size={16} /></button><button type="button" aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))} className={ghost}><Icon name="chevronRight" size={16} /></button></div>
            <h2 className={cn(heading, "text-lg")}>{cursor.toLocaleString("en", { month: "long", year: "numeric" })}</h2>
            <div className="ml-auto flex rounded-[var(--ui-radius)] bg-[var(--ui-surface-raised)] p-0.5">{(["month", "week"] as const).map((v) => <button key={v} type="button" onClick={() => setView(v)} className={cn("rounded-[calc(var(--ui-radius)-2px)] px-3 py-1 text-sm capitalize", view === v ? "bg-[var(--ui-surface)] font-semibold shadow-sm" : "text-[var(--ui-text-secondary)]")}>{v}</button>)}</div>
          </header>
          <div className="grid grid-cols-7 border-b border-[var(--ui-border)] text-center text-xs font-semibold text-[var(--ui-text-secondary)]">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-2">{d}</div>)}</div>
          <div className="grid grid-cols-7">
            {shown.map((d, i) => {
              const valid = d >= 1 && d <= days;
              return (
                <div key={i} onDoubleClick={() => valid && add(d)} onDragOver={(e) => valid && e.preventDefault()} onDrop={() => { if (drag && valid) setEvents((ev) => ev.map((x) => (x.id === drag ? { ...x, day: d } : x))); setDrag(null); }}
                  className={cn("border-r border-b border-[var(--ui-border-soft)] p-1.5 [&:nth-child(7n)]:border-r-0", view === "week" ? "min-h-72" : "min-h-24", !valid && "bg-[var(--ui-surface-soft)]")}>
                  {valid && <span className={cn("mb-1 flex size-6 items-center justify-center rounded-full text-xs", isToday(d) ? "bg-primary font-bold text-white" : "text-[var(--ui-text-secondary)]")}>{d}</span>}
                  {valid && events.filter((e) => e.day === d).map((e) => (
                    <div key={e.id} draggable onDragStart={() => setDrag(e.id)} className="mb-1 cursor-grab truncate rounded px-1.5 py-0.5 text-[11px] font-medium text-white active:cursor-grabbing" style={{ background: e.color }} title={e.title}>{e.time && <span className="opacity-80">{e.time} </span>}{e.title}</div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────────── Chat ───────────────────────────── */

interface Msg { id: number; from: "me" | "them"; text: string; time: string }
export function ChatApp() {
  const people = team.slice(1);
  const [active, setActive] = useState(0);
  const [threads, setThreads] = useState<Record<number, Msg[]>>({
    0: [{ id: 1, from: "them", text: "Hi! Is the 450W panel listing still available?", time: "10:02" }, { id: 2, from: "me", text: "Yes, 2 containers left in Rotterdam.", time: "10:04" }, { id: 3, from: "them", text: "Could you do $0.20/W for both?", time: "10:05" }],
  });
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const msgs = threads[active] ?? [];
  const send = () => {
    if (!text.trim()) return;
    const now = new Date().toTimeString().slice(0, 5);
    setThreads((t) => ({ ...t, [active]: [...(t[active] ?? []), { id: Date.now(), from: "me", text, time: now }] }));
    setText(""); setTyping(true);
    setTimeout(() => { setTyping(false); setThreads((t) => ({ ...t, [active]: [...(t[active] ?? []), { id: Date.now(), from: "them", text: "Sounds good, sending the offer now 👍", time: now }] })); setTimeout(() => end.current?.scrollIntoView({ block: "end" }), 30); }, 1400);
    setTimeout(() => end.current?.scrollIntoView({ block: "end" }), 30);
  };
  return (
    <div className={page}>
      <div className={cn(panel, "grid h-[calc(100dvh-3rem)] min-h-[560px] overflow-hidden md:grid-cols-[300px_1fr]")}>
        <aside className="hidden flex-col border-r border-[var(--ui-border)] md:flex">
          <div className="border-b border-[var(--ui-border)] p-4"><h2 className={cn(heading, "text-lg")}>Messages</h2><input placeholder="Search…" aria-label="Search chats" className="mt-3 h-9 w-full rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface-soft)] px-3 text-sm outline-none focus:border-primary" /></div>
          <ul className="flex-1 overflow-y-auto p-2">{people.map((p, i) => (
            <li key={p.name}><button type="button" onClick={() => setActive(i)} className={cn("flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition", i === active ? "bg-primary/10" : "hover:bg-[var(--ui-surface-raised)]")}>
              <Avatar name={p.name} dot={p.status === "online" ? "bg-emerald-500" : p.status === "busy" ? "bg-amber-500" : "bg-zinc-400"} />
              <span className="min-w-0 flex-1"><b className="block truncate text-sm text-[var(--ui-heading)]">{p.name}</b><span className="block truncate text-xs text-[var(--ui-text-secondary)]">{(threads[i] ?? []).at(-1)?.text ?? p.role}</span></span>
              {i === 2 && <span className="rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">2</span>}
            </button></li>))}
          </ul>
        </aside>
        <section className="flex min-h-0 flex-col">
          <header className="flex items-center gap-3 border-b border-[var(--ui-border)] p-4"><Avatar name={people[active].name} dot="bg-emerald-500" /><div><b className="text-sm text-[var(--ui-heading)]">{people[active].name}</b><p className="text-xs text-emerald-600">{typing ? "typing…" : "Online"}</p></div>
            <div className="ml-auto flex gap-1">{(["search", "info", "more"] as IconName[]).map((i) => <button key={i} type="button" aria-label={i} className="rounded-md p-2 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name={i} size={18} /></button>)}</div></header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[var(--ui-surface-soft)] p-5">
            {msgs.map((mm) => (
              <div key={mm.id} className={cn("flex animate-[ui-fade-up_.25s_ease-out]", mm.from === "me" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[70%] rounded-2xl px-4 py-2.5 text-sm", mm.from === "me" ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm bg-[var(--ui-surface)] text-[var(--ui-heading)] shadow-sm")}>{mm.text}<span className={cn("mt-1 block text-right text-[10px]", mm.from === "me" ? "text-white/70" : "text-[var(--ui-text-secondary)]")}>{mm.time}{mm.from === "me" && " ✓✓"}</span></div>
              </div>
            ))}
            {typing && <div className="flex w-16 gap-1 rounded-2xl bg-[var(--ui-surface)] px-4 py-3 shadow-sm">{[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-[ui-dot_1.2s_ease-in-out_infinite] rounded-full bg-zinc-400" style={{ animationDelay: `${i * 0.15}s` }} />)}</div>}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-2 border-t border-[var(--ui-border)] p-3">
            <button type="button" aria-label="Attach file" className="rounded-md p-2 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface-raised)]"><Icon name="link" size={18} /></button>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message…" aria-label="Message" className="h-10 flex-1 rounded-full border border-[var(--ui-border)] bg-[var(--ui-surface-soft)] px-4 text-sm outline-none focus:border-primary" />
            <button type="submit" aria-label="Send" className="flex size-10 items-center justify-center rounded-full bg-primary text-white transition hover:scale-105"><Icon name="send" size={17} /></button>
          </form>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────────── Kanban ───────────────────────────── */

interface Task { id: string; title: string; tag: string; tone: StatusTone; who: string; due: string }
export function KanbanApp() {
  const [cols, setCols] = useState<Record<string, Task[]>>({
    "To do": [{ id: "t1", title: "Design listing filters", tag: "Design", tone: "info", who: "Mei Lin", due: "Dec 08" }, { id: "t2", title: "Write payout docs", tag: "Docs", tone: "neutral", who: "Leo Brandt", due: "Dec 12" }],
    "In progress": [{ id: "t3", title: "Stripe webhooks", tag: "Backend", tone: "primary", who: "Omar Farooq", due: "Dec 06" }, { id: "t4", title: "Invoice PDF export", tag: "Feature", tone: "warning", who: "Daniel Ortiz", due: "Dec 09" }],
    Review: [{ id: "t5", title: "Sidebar resize", tag: "UI", tone: "info", who: "Mei Lin", due: "Dec 05" }],
    Done: [{ id: "t6", title: "Chat unread badges", tag: "Feature", tone: "success", who: "Malik Mueez", due: "Dec 01" }],
  });
  const [drag, setDrag] = useState<{ id: string; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const drop = (to: string) => (e: DragEvent) => {
    e.preventDefault(); setOver(null);
    if (!drag) return;
    setCols((c) => { const t = c[drag.from].find((x) => x.id === drag.id)!; return { ...c, [drag.from]: c[drag.from].filter((x) => x.id !== drag.id), [to]: [...c[to].filter((x) => x.id !== drag.id), t] }; });
    setDrag(null);
  };
  const addTask = (col: string) => setCols((c) => ({ ...c, [col]: [...c[col], { id: String(Date.now()), title: "New task", tag: "Task", tone: "neutral", who: "Malik Mueez", due: "—" }] }));
  return (
    <div className={page}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 className={cn(heading, "text-2xl")}>Sprint board</h1><p className="text-sm text-[var(--ui-text-secondary)]">Drag cards between columns</p></div><div className="flex -space-x-2">{team.slice(0, 5).map((t) => <span key={t.name} className="ring-2 ring-[var(--ui-bg-layout)] rounded-full"><Avatar name={t.name} size={8} /></span>)}</div></div>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {Object.entries(cols).map(([name, tasks]) => (
          <section key={name} onDragOver={(e) => { e.preventDefault(); setOver(name); }} onDragLeave={() => setOver(null)} onDrop={drop(name)}
            className={cn("flex w-72 shrink-0 flex-col rounded-[var(--ui-radius-card)] bg-[var(--ui-surface-raised)] p-3 transition", over === name && "ring-2 ring-primary")}>
            <header className="mb-3 flex items-center justify-between px-1"><b className="text-sm text-[var(--ui-heading)]">{name} <span className="ml-1 rounded-full bg-[var(--ui-surface)] px-2 text-xs text-[var(--ui-text-secondary)]">{tasks.length}</span></b><button type="button" aria-label={`Add task to ${name}`} onClick={() => addTask(name)} className="rounded-md p-1 text-[var(--ui-text-secondary)] hover:bg-[var(--ui-surface)]"><Icon name="plus" size={16} /></button></header>
            <div className="flex min-h-24 flex-col gap-2.5">
              {tasks.map((t) => (
                <article key={t.id} draggable onDragStart={() => setDrag({ id: t.id, from: name })} onDragEnd={() => setDrag(null)}
                  className={cn("cursor-grab rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3.5 shadow-sm transition hover:shadow-md active:cursor-grabbing", drag?.id === t.id && "rotate-2 opacity-50")}>
                  <StatusTag tone={t.tone} dot={false}>{t.tag}</StatusTag>
                  <p className="mt-2 text-sm font-medium text-[var(--ui-heading)]">{t.title}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-[var(--ui-text-secondary)]"><span className="flex items-center gap-1"><Icon name="clock" size={13} />{t.due}</span><Avatar name={t.who} size={6} /></div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────────── Email ───────────────────────────── */

export function EmailApp() {
  const mails = useMemo(() => team.map((t, i) => ({ id: i, from: t.name, subject: ["Container offer: 2× Mono 450W", "Invoice INV-2044 paid", "Re: Q1 pricing deck", "Shipping update — Rotterdam", "Welcome to the team!", "Weekly report"][i], preview: "Hi Mueez, following up on our conversation from yesterday about the…", time: ["10:24", "09:12", "Yesterday", "Yesterday", "Dec 02", "Dec 01"][i], unread: i < 3, star: i % 2 === 0, label: (["primary", "success", "warning", "info", "neutral", "primary"] as StatusTone[])[i] })), []);
  const [folder, setFolder] = useState("Inbox");
  const [open, setOpen] = useState<number | null>(0);
  const [starred, setStarred] = useState(mails.filter((m) => m.star).map((m) => m.id));
  const mail = open === null ? null : mails[open];
  return (
    <div className={page}>
      <div className={cn(panel, "grid h-[calc(100dvh-3rem)] min-h-[560px] overflow-hidden lg:grid-cols-[220px_360px_1fr]")}>
        <aside className="hidden space-y-1 border-r border-[var(--ui-border)] p-4 lg:block">
          <button type="button" className={cn(primary, "mb-4 w-full justify-center")}><Icon name="edit" size={15} />Compose</button>
          {([["Inbox", "inbox", 3], ["Starred", "star"], ["Sent", "send"], ["Drafts", "file", 1], ["Trash", "trash"]] as [string, IconName, number?][]).map(([f, i, n]) => (
            <button key={f} type="button" onClick={() => setFolder(f)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm", folder === f ? "bg-primary/10 font-semibold text-primary" : "hover:bg-[var(--ui-surface-raised)]")}><Icon name={i} size={16} />{f}{n && <span className="ml-auto text-xs">{n}</span>}</button>
          ))}
        </aside>
        <ul className="overflow-y-auto border-r border-[var(--ui-border)]">
          {mails.map((m) => (
            <li key={m.id}><button type="button" onClick={() => setOpen(m.id)} className={cn("block w-full border-b border-[var(--ui-border-soft)] p-4 text-left transition", open === m.id ? "bg-primary/5" : "hover:bg-[var(--ui-row-hover)]")}>
              <span className="flex items-center gap-2"><span className={cn("size-2 rounded-full", m.unread ? "bg-primary" : "bg-transparent")} /><b className={cn("flex-1 truncate text-sm", m.unread ? "text-[var(--ui-heading)]" : "font-medium")}>{m.from}</b><span className="text-xs text-[var(--ui-text-secondary)]">{m.time}</span></span>
              <span className={cn("mt-1 block truncate pl-4 text-sm", m.unread && "font-semibold text-[var(--ui-heading)]")}>{m.subject}</span>
              <span className="mt-0.5 block truncate pl-4 text-xs text-[var(--ui-text-secondary)]">{m.preview}</span>
            </button></li>
          ))}
        </ul>
        <article className="hidden min-w-0 flex-col lg:flex">
          {mail ? (
            <>
              <header className="flex items-start gap-3 border-b border-[var(--ui-border)] p-5">
                <div className="min-w-0 flex-1"><h2 className={cn(heading, "text-lg")}>{mail.subject}</h2><div className="mt-3 flex items-center gap-3"><Avatar name={mail.from} /><div><b className="text-sm text-[var(--ui-heading)]">{mail.from}</b><p className="text-xs text-[var(--ui-text-secondary)]">to me · {mail.time}</p></div></div></div>
                <button type="button" aria-label="Star" onClick={() => setStarred((s) => (s.includes(mail.id) ? s.filter((x) => x !== mail.id) : [...s, mail.id]))} className={cn("rounded-md p-2", starred.includes(mail.id) ? "text-amber-400" : "text-[var(--ui-text-secondary)]")}><Icon name="star" size={18} /></button>
                <button type="button" aria-label="Delete" className="rounded-md p-2 text-[var(--ui-text-secondary)] hover:text-red-500"><Icon name="trash" size={18} /></button>
              </header>
              <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm leading-relaxed"><p>Hi Mueez,</p><p>Following up on our conversation from yesterday. We'd like to confirm both containers at the agreed price and arrange pickup from Rotterdam next week.</p><p>Could you send over the invoice and the packing list when you get a moment?</p><p>Best,<br />{mail.from}</p>
                <div className="flex gap-3">{["packing-list.pdf", "specs.xlsx"].map((f) => <span key={f} className="flex items-center gap-2 rounded-lg border border-[var(--ui-border)] px-3 py-2 text-xs"><Icon name="file" size={15} className="text-primary" />{f}</span>)}</div>
              </div>
              <div className="border-t border-[var(--ui-border)] p-4"><textarea rows={3} placeholder="Write a reply…" aria-label="Reply" className="w-full resize-none rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface-soft)] p-3 text-sm outline-none focus:border-primary" /><div className="mt-2 flex justify-end"><button type="button" className={primary}><Icon name="send" size={15} />Send</button></div></div>
            </>
          ) : <p className="m-auto text-sm text-[var(--ui-text-secondary)]">Select an email</p>}
        </article>
      </div>
    </div>
  );
}

/* ───────────────────────────── File manager ───────────────────────────── */

export function FileManager() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sel, setSel] = useState<string[]>([]);
  const folders = [["Contracts", 24, "#155dfc"], ["Invoices", 182, "#10b981"], ["Spec sheets", 67, "#fa8c15"], ["Photos", 340, "#a855f7"]] as const;
  const files = [["Q4-report.pdf", "2.4 MB", "file"], ["price-list.xlsx", "860 KB", "columns"], ["warehouse.jpg", "4.1 MB", "eye"], ["contract-brightline.pdf", "1.2 MB", "file"], ["logo.svg", "12 KB", "star"], ["notes.docx", "96 KB", "edit"]] as [string, string, IconName][];
  const used = 68;
  return (
    <div className={page}>
      <div className="grid gap-5 xl:grid-cols-[1fr_280px]">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3"><h1 className={cn(heading, "text-2xl")}>Files</h1>
            <div className="ml-auto flex gap-2"><button type="button" className={ghost}><Icon name="plus" size={15} />Folder</button><button type="button" className={primary}><Icon name="upload" size={15} />Upload</button>
              <div className="flex rounded-[var(--ui-radius)] border border-[var(--ui-border)] p-0.5">{(["grid", "list"] as const).map((v) => <button key={v} type="button" aria-label={`${v} view`} onClick={() => setView(v)} className={cn("rounded p-1.5", view === v ? "bg-primary text-white" : "text-[var(--ui-text-secondary)]")}><Icon name={v} size={15} /></button>)}</div></div>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{folders.map(([n, c, col]) => (
            <button key={n} type="button" className={cn(panel, "group p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md")}>
              <svg viewBox="0 0 48 40" className="h-10 w-12 transition-transform group-hover:scale-110"><path d="M2 6a4 4 0 0 1 4-4h12l5 5h19a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill={col} opacity=".9" /><path d="M2 14h44v20a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill={col} /></svg>
              <b className="mt-3 block text-sm text-[var(--ui-heading)]">{n}</b><span className="text-xs text-[var(--ui-text-secondary)]">{c} files</span>
            </button>))}
          </div>
          <div className={cn(panel, "p-4")}>
            <div className="mb-3 flex items-center justify-between"><b className="text-sm text-[var(--ui-heading)]">Recent files</b>{sel.length > 0 && <span className="flex items-center gap-2 text-xs">{sel.length} selected<button type="button" onClick={() => setSel([])} className="text-red-500">Delete</button></span>}</div>
            <div className={view === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" : "divide-y divide-[var(--ui-border-soft)]"}>
              {files.map(([n, size, icon]) => {
                const on = sel.includes(n);
                const toggle = () => setSel((s) => (on ? s.filter((x) => x !== n) : [...s, n]));
                return view === "grid" ? (
                  <button key={n} type="button" onClick={toggle} aria-pressed={on} className={cn("rounded-xl border p-3 text-left transition", on ? "border-primary bg-primary/5" : "border-[var(--ui-border)] hover:bg-[var(--ui-surface-raised)]")}>
                    <span className="flex aspect-square items-center justify-center rounded-lg bg-[var(--ui-surface-soft)] text-primary"><Icon name={icon} size={26} /></span>
                    <span className="mt-2 block truncate text-xs font-medium text-[var(--ui-heading)]">{n}</span><span className="text-[11px] text-[var(--ui-text-secondary)]">{size}</span>
                  </button>
                ) : (
                  <label key={n} className="flex cursor-pointer items-center gap-3 py-2.5 text-sm"><input type="checkbox" checked={on} onChange={toggle} className="accent-[var(--ui-primary)]" /><Icon name={icon} size={17} className="text-primary" /><span className="flex-1 truncate text-[var(--ui-heading)]">{n}</span><span className="text-xs text-[var(--ui-text-secondary)]">{size}</span></label>
                );
              })}
            </div>
          </div>
        </div>
        <aside className={cn(panel, "h-fit p-5")}>
          <b className="text-sm text-[var(--ui-heading)]">Storage</b>
          <div className="mt-4 flex items-center justify-center"><svg viewBox="0 0 36 36" className="size-36 -rotate-90"><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--ui-surface-raised)" strokeWidth="3" /><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--ui-primary)" strokeWidth="3" strokeDasharray={`${used} 100`} strokeLinecap="round" /></svg><span className="absolute text-center"><b className="block font-display text-2xl text-[var(--ui-heading)]">{used}%</b><span className="text-xs text-[var(--ui-text-secondary)]">of 50 GB</span></span></div>
          <ul className="mt-4 space-y-2.5 text-sm">{folders.map(([n, , col], i) => <li key={n} className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: col }} />{n}<span className="ml-auto text-xs text-[var(--ui-text-secondary)]">{[4.2, 12.8, 3.1, 14][i]} GB</span></li>)}</ul>
          <button type="button" className={cn(primary, "mt-5 w-full justify-center")}>Upgrade storage</button>
        </aside>
      </div>
    </div>
  );
}

/* ───────────────────────────── Settings ───────────────────────────── */

function Toggle({ label, desc, defaultOn = false }: { label: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-4"><div><p className="text-sm font-medium text-[var(--ui-heading)]">{label}</p><p className="text-xs text-[var(--ui-text-secondary)]">{desc}</p></div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => setOn(!on)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition", on ? "bg-primary" : "bg-zinc-300 dark:bg-zinc-700")}><span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} /></button>
    </div>
  );
}

export function SettingsPage() {
  const tabs: [string, IconName][] = [["Profile", "user"], ["Account", "settings"], ["Notifications", "bell"], ["Billing", "card"], ["Team", "users"], ["Security", "shield"]];
  const [tab, setTab] = useState("Profile");
  const field = (label: string, value: string, type = "text") => <label className="block"><span className="text-sm font-medium text-[var(--ui-heading)]">{label}</span><input type={type} defaultValue={value} className="mt-1.5 h-10 w-full rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>;
  const body: Record<string, ReactNode> = {
    Profile: <div className="space-y-5"><div className="flex items-center gap-4"><Avatar name="Malik Mueez" size={16} /><div className="flex gap-2"><button type="button" className={primary}>Change photo</button><button type="button" className={ghost}>Remove</button></div></div><div className="grid gap-4 sm:grid-cols-2">{field("First name", "Malik")}{field("Last name", "Mueez")}{field("Email", "mueez@kitebase.dev", "email")}{field("Phone", "+1 415 555 0142")}</div><label className="block"><span className="text-sm font-medium text-[var(--ui-heading)]">Bio</span><textarea rows={3} defaultValue="Head of Sales. Renewable energy for 10 years." className="mt-1.5 w-full rounded-[var(--ui-radius)] border border-[var(--ui-border)] bg-[var(--ui-surface)] p-3 text-sm outline-none focus:border-primary" /></label></div>,
    Account: <div className="space-y-4">{field("Username", "mueez")}{field("Language", "English")}{field("Time zone", "(GMT+5) Karachi")}<div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10"><b className="text-sm text-red-700 dark:text-red-400">Delete account</b><p className="mt-1 text-xs text-red-600/80">This permanently removes your data.</p><button type="button" className={cn(btn, "mt-3 bg-red-600 text-white hover:bg-red-700")}>Delete account</button></div></div>,
    Notifications: <div className="divide-y divide-[var(--ui-border-soft)]"><Toggle label="New offers" desc="When a buyer sends or counters an offer" defaultOn /><Toggle label="Payments" desc="When an invoice is paid or overdue" defaultOn /><Toggle label="Chat messages" desc="Push notifications for new messages" /><Toggle label="Weekly digest" desc="A summary every Monday" defaultOn /><Toggle label="Product updates" desc="New features and tips" /></div>,
    Billing: <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-linear-to-r from-primary to-[#003366] p-5 text-white"><div><p className="text-xs text-white/70">Current plan</p><b className="font-display text-xl">Growth · $49/mo</b><p className="text-xs text-white/70">Renews Jan 4, 2027</p></div><button type="button" className={cn(btn, "bg-white text-[#003366]")}>Upgrade</button></div><div className="flex items-center gap-4 rounded-xl border border-[var(--ui-border)] p-4"><span className="rounded-md bg-[#1a1f71] px-2 py-1 text-xs font-bold text-white">VISA</span><span className="flex-1 text-sm">•••• 4242 · expires 08/28</span><button type="button" className={ghost}>Edit</button></div></div>,
    Team: <ul className="divide-y divide-[var(--ui-border-soft)]">{team.map((t, i) => <li key={t.name} className="flex items-center gap-3 py-3"><Avatar name={t.name} /><div className="flex-1"><b className="text-sm text-[var(--ui-heading)]">{t.name}</b><p className="text-xs text-[var(--ui-text-secondary)]">{t.email}</p></div><select defaultValue={i === 0 ? "Owner" : i < 3 ? "Admin" : "Member"} aria-label={`Role for ${t.name}`} className="h-8 rounded-md border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2 text-xs"><option>Owner</option><option>Admin</option><option>Member</option></select></li>)}</ul>,
    Security: <div className="space-y-4">{field("Current password", "", "password")}{field("New password", "", "password")}<div className="divide-y divide-[var(--ui-border-soft)]"><Toggle label="Two-factor authentication" desc="Ask for a code when signing in" defaultOn /><Toggle label="Login alerts" desc="Email me about new sign-ins" defaultOn /></div></div>,
  };
  return (
    <div className={page}>
      <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-[220px_1fr]">
        <nav aria-label="Settings" className={cn(panel, "h-fit p-2")}>{tabs.map(([t, i]) => <button key={t} type="button" onClick={() => setTab(t)} aria-current={tab === t ? "page" : undefined} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition", tab === t ? "bg-primary/10 font-semibold text-primary" : "hover:bg-[var(--ui-surface-raised)]")}><Icon name={i} size={16} />{t}</button>)}</nav>
        <section className={cn(panel, "p-6")}><h2 className={cn(heading, "text-lg")}>{tab}</h2><p className="mb-6 text-sm text-[var(--ui-text-secondary)]">Manage your {tab.toLowerCase()} settings.</p>{body[tab]}
          <div className="mt-6 flex justify-end gap-2 border-t border-[var(--ui-border)] pt-5"><button type="button" className={ghost}>Cancel</button><button type="button" className={primary}>Save changes</button></div></section>
      </div>
    </div>
  );
}

/* ───────────────────────────── Notifications ───────────────────────────── */

export function NotificationsCenter() {
  const [items, setItems] = useState([
    { id: 1, icon: "tag" as IconName, tone: "#155dfc", title: "New offer on Mono 450W", text: "Daniel offered $0.21/W for 2 containers", time: "2m", unread: true, kind: "Offers" },
    { id: 2, icon: "checkCircle" as IconName, tone: "#10b981", title: "Invoice INV-2044 paid", text: "$12,480 from Brightline Energy", time: "1h", unread: true, kind: "Payments" },
    { id: 3, icon: "message" as IconName, tone: "#a855f7", title: "Mei Lin mentioned you", text: "“@Mueez can you check the filters?”", time: "3h", unread: false, kind: "Mentions" },
    { id: 4, icon: "alert" as IconName, tone: "#fa8c15", title: "Listing expires tomorrow", text: "Hybrid inverters 10kW", time: "5h", unread: false, kind: "Offers" },
    { id: 5, icon: "users" as IconName, tone: "#0ea5e9", title: "Omar joined the team", text: "Backend engineer", time: "1d", unread: false, kind: "Mentions" },
  ]);
  const [tab, setTab] = useState("All");
  const shown = items.filter((i) => tab === "All" || i.kind === tab);
  return (
    <div className={cn(page, "flex justify-center")}>
      <div className={cn(panel, "w-full max-w-md self-start overflow-hidden shadow-xl")}>
        <header className="flex items-center justify-between bg-[#003366] p-4 text-white"><b>Notifications <span className="ml-1 rounded-full bg-[#fa8c15] px-2 py-0.5 text-xs">{items.filter((i) => i.unread).length} new</span></b><button type="button" onClick={() => setItems((x) => x.map((i) => ({ ...i, unread: false })))} className="text-xs text-white/75 hover:text-white">Mark all read</button></header>
        <div className="flex gap-1 border-b border-[var(--ui-border)] px-3">{["All", "Offers", "Payments", "Mentions"].map((t) => <button key={t} type="button" onClick={() => setTab(t)} className={cn("relative px-3 py-2.5 text-sm", tab === t ? "font-semibold text-primary" : "text-[var(--ui-text-secondary)]")}>{t}{tab === t && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />}</button>)}</div>
        <ul className="max-h-[440px] overflow-y-auto">{shown.map((n) => (
          <li key={n.id} className={cn("group flex gap-3 border-b border-[var(--ui-border-soft)] p-4 transition hover:bg-[var(--ui-row-hover)]", n.unread && "bg-primary/[.04]")}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: n.tone }}><Icon name={n.icon} size={17} /></span>
            <div className="min-w-0 flex-1"><p className={cn("text-sm", n.unread ? "font-semibold text-[var(--ui-heading)]" : "text-[var(--ui-heading)]")}>{n.title}</p><p className="truncate text-xs text-[var(--ui-text-secondary)]">{n.text}</p><p className="mt-1 text-[11px] text-[var(--ui-text-secondary)]">{n.time} ago</p></div>
            {n.unread && <span className="mt-1.5 size-2 rounded-full bg-primary" />}
            <button type="button" aria-label="Dismiss" onClick={() => setItems((x) => x.filter((i) => i.id !== n.id))} className="self-start rounded p-1 text-[var(--ui-text-secondary)] opacity-0 transition group-hover:opacity-100 hover:text-red-500"><Icon name="x" size={14} /></button>
          </li>))}
          {!shown.length && <li className="p-10 text-center text-sm text-[var(--ui-text-secondary)]">You're all caught up 🎉</li>}
        </ul>
      </div>
    </div>
  );
}

/* ───────────────────────────── Invoice builder ───────────────────────────── */

export function InvoiceBuilder() {
  const [lines, setLines] = useState([{ id: 1, item: "Mono 450W panel", qty: 620, rate: 94.5 }, { id: 2, item: "Hybrid inverter 10kW", qty: 24, rate: 1180 }]);
  const [tax, setTax] = useState(8);
  const [discount, setDiscount] = useState(0);
  const sub = lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const total = sub * (1 + tax / 100) - discount;
  const fmt = (v: number) => `$${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const upd = (id: number, k: "item" | "qty" | "rate", v: string) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, [k]: k === "item" ? v : Number(v) || 0 } : l)));
  const inp = "h-9 w-full rounded-md border border-[var(--ui-border)] bg-[var(--ui-surface)] px-2.5 text-sm outline-none focus:border-primary";
  return (
    <div className={page}>
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3"><h1 className={cn(heading, "text-2xl")}>New invoice</h1><div className="flex gap-2"><button type="button" className={ghost}><Icon name="eye" size={15} />Preview</button><button type="button" className={primary}><Icon name="send" size={15} />Save & send</button></div></div>
        <div className={cn(panel, "space-y-6 p-6")}>
          <div className="grid gap-4 sm:grid-cols-3"><label className="text-sm"><span className="font-medium text-[var(--ui-heading)]">Client</span><select className={cn(inp, "mt-1.5")}><option>Brightline Energy</option><option>Helio Traders</option><option>Nova Solar</option></select></label><label className="text-sm"><span className="font-medium text-[var(--ui-heading)]">Issue date</span><input type="date" defaultValue="2026-12-04" className={cn(inp, "mt-1.5")} /></label><label className="text-sm"><span className="font-medium text-[var(--ui-heading)]">Due date</span><input type="date" defaultValue="2026-12-18" className={cn(inp, "mt-1.5")} /></label></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead><tr className="text-left text-xs tracking-wide text-[var(--ui-table-head)] uppercase"><th className="pb-2">Item</th><th className="w-24 pb-2">Qty</th><th className="w-32 pb-2">Rate</th><th className="w-32 pb-2 text-right">Amount</th><th className="w-10" /></tr></thead>
            <tbody>{lines.map((l) => <tr key={l.id}><td className="py-1.5 pr-2"><input value={l.item} onChange={(e) => upd(l.id, "item", e.target.value)} aria-label="Item" className={inp} /></td><td className="py-1.5 pr-2"><input type="number" value={l.qty} onChange={(e) => upd(l.id, "qty", e.target.value)} aria-label="Quantity" className={inp} /></td><td className="py-1.5 pr-2"><input type="number" value={l.rate} onChange={(e) => upd(l.id, "rate", e.target.value)} aria-label="Rate" className={inp} /></td><td className="py-1.5 text-right font-medium tabular-nums text-[var(--ui-heading)]">{fmt(l.qty * l.rate)}</td><td className="py-1.5 text-right"><button type="button" aria-label="Remove line" onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} className="rounded p-1.5 text-[var(--ui-text-secondary)] hover:text-red-500"><Icon name="trash" size={15} /></button></td></tr>)}</tbody></table></div>
          <button type="button" onClick={() => setLines((ls) => [...ls, { id: Date.now(), item: "", qty: 1, rate: 0 }])} className={ghost}><Icon name="plus" size={15} />Add line</button>
          <div className="flex justify-end"><dl className="w-full max-w-xs space-y-2 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{fmt(sub)}</dd></div><div className="flex items-center justify-between gap-3"><dt>Tax %</dt><dd><input type="number" value={tax} onChange={(e) => setTax(Number(e.target.value) || 0)} aria-label="Tax percent" className={cn(inp, "h-8 w-20 text-right")} /></dd></div><div className="flex items-center justify-between gap-3"><dt>Discount $</dt><dd><input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} aria-label="Discount" className={cn(inp, "h-8 w-24 text-right")} /></dd></div><div className="flex justify-between rounded-lg bg-primary/10 px-3 py-2.5 text-base font-bold text-primary"><dt>Total</dt><dd className="tabular-nums">{fmt(total)}</dd></div></dl></div>
        </div>
      </div>
    </div>
  );
}

export type CalendarAppProps = Parameters<typeof CalendarApp>[0];
export type AppScreenProps = Record<string, never>;
