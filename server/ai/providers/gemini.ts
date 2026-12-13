import type { ChatMessage } from "../types"
import { ProviderError } from "../provider-errors"

export function hasGeminiKey() {
  return Boolean(process.env.GEMINI_API_KEY?.trim())
}

function toGeminiContents(messages: ChatMessage[]) {
  const systemParts = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n")

  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }))

  return { systemParts, contents }
}

export async function geminiComplete(
  model: string,
  messages: ChatMessage[],
  maxTokens: number
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    throw new ProviderError("GEMINI_API_KEY not set")
  }

  const { systemParts, contents } = toGeminiContents(messages)
  // GOOGLE_GEMINI_BASE_URL is set automatically by Netlify AI Gateway on deployed sites.
  const baseUrl = (
    process.env.GOOGLE_GEMINI_BASE_URL?.trim() || "https://generativelanguage.googleapis.com"
  ).replace(/\/$/, "")
  const url = `${baseUrl}/v1beta/models/${model}:generateContent`

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: systemParts ? { parts: [{ text: systemParts }] } : undefined,
        contents,
        generationConfig: {
          temperature: 0.7,
          // Newer Gemini models spend part of the budget on reasoning; keep room for the answer.
          maxOutputTokens: Math.max(maxTokens, 1024),
        },
      }),
    })

    if (!res.ok) {
      const body = await res.text()
      throw new ProviderError(`Gemini ${res.status}: ${body.slice(0, 200)}`, {
        status: res.status,
      })
    }

    const data = await res.json()
    const parts: Array<{ text?: string; thought?: boolean }> =
      data.candidates?.[0]?.content?.parts ?? []
    const content = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("")

    if (!content) {
      throw new ProviderError("Empty response from Gemini")
    }

    return content as string
  } catch (error) {
    throw ProviderError.fromUnknown(error, "Gemini request failed")
  }
}
