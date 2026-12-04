import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Renders children inside an iframe so Tailwind breakpoints (sm:, md:, lg:)
 * respond to the frame width — real responsive previews, not just a narrow div.
 * Parent stylesheets are mirrored into the frame (also on HMR updates).
 */
export function PreviewFrame({ children, dark, vars, height, bare = false, refreshKey, dir = "ltr" }: { children: ReactNode; dark: boolean; vars: CSSProperties; height: number; bare?: boolean; dir?: "ltr" | "rtl"; /** Re-apply theme when this changes (a demo may have toggled it) */ refreshKey?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const frame = ref.current;
    const doc = frame?.contentDocument;
    if (!frame || !doc) return;
    doc.open();
    doc.write('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="preview-root"></div></body></html>');
    doc.close();

    const syncStyles = () => {
      doc.head.querySelectorAll("[data-mirrored]").forEach((n) => n.remove());
      document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
        const clone = node.cloneNode(true) as HTMLElement;
        clone.setAttribute("data-mirrored", "");
        doc.head.appendChild(clone);
      });
    };
    syncStyles();
    const observer = new MutationObserver(syncStyles);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    setMount(doc.getElementById("preview-root"));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (!doc?.documentElement) return;
    const html = doc.documentElement;
    const apply = () => {
      html.classList.toggle("dark", dark);
      html.style.colorScheme = dark ? "dark" : "light";
    };
    apply();
    html.dir = dir;
    for (const [k, v] of Object.entries(vars)) html.style.setProperty(k, String(v));
    doc.body.className = "m-0 min-h-screen bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100";
    // A demo that manages its own theme (e.g. ThemeToggle) may apply it while mounting; the preview switch wins
    const raf = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(raf);
  }, [dark, vars, mount, refreshKey, dir]);

  return (
    <>
      <iframe ref={ref} title="Component preview" className="block w-full border-0 bg-transparent" style={{ height }} />
      {mount && createPortal(bare ? <div className="min-h-screen">{children}</div> : <div className="flex min-h-screen items-center justify-center p-6 sm:p-10">{children}</div>, mount)}
    </>
  );
}
