"use client";

import { usePathname, useRouter } from "next/navigation";
import { AdminShell } from "kitebase";
import { nav } from "@/lib/nav";

/** Every page inside (app)/ shares this shell: sidebar, topbar and the user card. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const active = usePathname().split("/")[1] || "dashboard";
  const title = nav.flatMap((g) => g.items).find((i) => i.id === active)?.label ?? "Dashboard";
  return (
    <AdminShell nav={nav} activeId={active} onNavigate={(item) => router.push(`/${item.id}`)} title={title} brand="Kitebase" user={{ name: "Malik Mueez", email: "mueez@kitebase.com" }}>
      {children}
    </AdminShell>
  );
}
