import type { ChatMessage } from "../types"
import { ProviderError } from "../provider-errors"

export function hasOpenAiKey() {
  return Boolean(process.env.OPENAI_API_KEY?.trim())
}

export async function openaiComplete(
  model: string,
  messages: ChatMessage[],
  maxTokens: number
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (!apiKey) {
    throw new ProviderError("OPENAI_API_KEY not set")
  }

  try {
    // OPENAI_BASE_URL is set automatically by Netlify AI Gateway on deployed sites.
    const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, "")
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: maxTokens,
      }),
    })

    if (!res.ok) {
      const body = await res.text()
      throw new ProviderError(`OpenAI ${res.status}: ${body.slice(0, 200)}`, {
        status: res.status,
      })
    }

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new ProviderError("Empty response from OpenAI")
    }

    return content as string
  } catch (error) {
    throw ProviderError.fromUnknown(error, "OpenAI request failed")
  }
}
