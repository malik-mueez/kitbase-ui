"use client";

import { DataGrid, StatusTag, type GridColumn } from "kitebase";

type Deal = { id: number; company: string; owner: string; stage: "Lead" | "Quoted" | "Won" | "Lost"; amount: number };
const tone = { Lead: "neutral", Quoted: "info", Won: "success", Lost: "danger" } as const;

// Replace with data from your API or database
const deals: Deal[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  company: `${["Helio", "Brightline", "Nova", "Sunpeak"][i % 4]} Energy #${1000 + i}`,
  owner: ["Malik Mueez", "Daniel Ortiz", "Mei Lin"][i % 3],
  stage: (["Lead", "Quoted", "Won", "Lost"] as const)[(i * 7) % 4],
  amount: 500 + ((i * 7919) % 49500),
}));

const columns: GridColumn<Deal>[] = [
  { key: "company", title: "Company", width: 240, pinned: true, editable: true },
  { key: "owner", title: "Owner", width: 160 },
  { key: "stage", title: "Stage", width: 140, render: (v) => <StatusTag tone={tone[v as Deal["stage"]]}>{String(v)}</StatusTag> },
  { key: "amount", title: "Amount", width: 140, align: "right", type: "number", editable: true, render: (v) => `$${Number(v).toLocaleString()}` },
];

export default function DealsPage() {
  return <DataGrid rows={deals} columns={columns} height={560} exportName="deals" onRowsChange={(rows) => console.log("save", rows.length)} />;
}
