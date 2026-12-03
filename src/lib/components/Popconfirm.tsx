import { useState, type ComponentProps, type ReactNode } from "react";
import { Popover } from "../dashboard/Overlays";
import { Icon } from "../dashboard/icons";
import { Button } from "./Button";

export interface PopconfirmProps {
  /** The element that opens the confirm (usually a button) */
  children: ComponentProps<typeof Popover>["trigger"];
  title: ReactNode;
  description?: ReactNode;
  okText?: string;
  cancelText?: string;
  /** Red confirm button, for deletes */
  danger?: boolean;
  /** Can return a promise; the button shows a spinner until it settles */
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  align?: "start" | "end" | "center";
  side?: "bottom" | "top";
}

/** Small inline confirm next to the button, for quick actions that don't need a full Modal. */
export function Popconfirm({ children, title, description, okText = "Yes", cancelText = "No", danger, onConfirm, onCancel, align = "start", side = "bottom" }: PopconfirmProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try { await onConfirm?.(); setOpen(false); } finally { setBusy(false); }
  };
  return (
    <Popover trigger={children} open={open} onOpenChange={setOpen} align={align} side={side} className="w-72 p-3">
      <div className="flex gap-2.5">
        <span className={danger ? "text-red-500" : "text-amber-500"}><Icon name="alert" size={18} /></span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
          {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
        </div>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={() => { setOpen(false); onCancel?.(); }}>{cancelText}</Button>
        <Button size="sm" variant={danger ? "danger" : "primary"} loading={busy} onClick={confirm}>{okText}</Button>
      </div>
    </Popover>
  );
}
