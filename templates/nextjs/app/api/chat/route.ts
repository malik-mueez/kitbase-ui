import Anthropic from "@anthropic-ai/sdk";

const SYSTEM = "You are the Kitebase assistant inside a sales dashboard. Answer clearly and briefly. Use Markdown for lists and code.";

export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: Anthropic.Beta.BetaMessageParam[] };

  try {
    // Reads ANTHROPIC_API_KEY (or an `ant auth login` profile) from the environment
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      system: SYSTEM,
      messages,
      output_config: { effort: "low" }, // chat: fast and cheap; raise for harder tasks
      // If Claude declines for safety reasons, the API retries on a fallback model in the same call
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    if (response.stop_reason === "refusal") {
      return new Response("Sorry, I can't help with that request.");
    }
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n");
    return new Response(text);
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return new Response("The assistant isn't configured yet: set **ANTHROPIC_API_KEY** in `.env.local` and restart the dev server.");
    }
    if (error instanceof Anthropic.RateLimitError) {
      return new Response("Too many requests right now. Please try again in a moment.", { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      return new Response(`Assistant error (${error.status}). Please try again.`, { status: 502 });
    }
    return new Response("The assistant isn't configured yet: set **ANTHROPIC_API_KEY** in `.env.local` and restart the dev server.");
  }
}
