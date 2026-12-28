import { callSarvam, type Answer } from "./call.ts";

export type Message = { role: "system" | "user"; content: string };

/** A short text written by Sarvam 105B. It answers at once: with reasoning on, it thinks for longer than people wait. */
export function chat(messages: Message[]): Promise<Answer> {
  const body = JSON.stringify({ model: "sarvam-105b", messages, temperature: 0.2, max_tokens: 400, reasoning_effort: "none" });
  return callSarvam("/v2/chat/completions", body, (json) => {
    const [choice] = (json.choices ?? []) as { message?: { content?: unknown } }[];
    return typeof choice?.message?.content === "string" ? choice.message.content.trim() : null;
  });
}
