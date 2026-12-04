"use client";

import { AiChat, type AiMessage } from "kitebase";

async function ask(_prompt: string, history: AiMessage[]) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
  });
  return res.text();
}

export default function AssistantPage() {
  return <AiChat onAsk={ask} sidebar={false} models={["Claude Opus 5.5"]} className="h-[calc(100dvh-8rem)] min-h-[520px] overflow-hidden rounded-[var(--ui-radius-card)] border border-[var(--ui-border)]" />;
}
