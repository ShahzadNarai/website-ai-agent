import type { ChatMessage } from "../types"
import { ProviderError } from "../provider-errors"

const GROQ_API_KEYS =
  process.env.GROQ_API_KEYS?.split(",").map((k) => k.trim()).filter(Boolean) ?? []

let keyIndex = 0

export function getGroqKeyCount() {
  return GROQ_API_KEYS.length
}

export function logGroqKeyStatus() {
  if (GROQ_API_KEYS.length === 0) {
    console.warn("[Dexter] No GROQ_API_KEYS set — skipping Groq and using OpenAI/Gemini")
  } else {
    console.log(`[Dexter] Loaded ${GROQ_API_KEYS.length} Groq API key(s)`)
  }
}

function nextGroqKey(): string {
  if (GROQ_API_KEYS.length === 0) {
    throw new ProviderError("No Groq API keys available")
  }
  const key = GROQ_API_KEYS[keyIndex]
  keyIndex = (keyIndex + 1) % GROQ_API_KEYS.length
  return key
}

async function readGroqError(res: Response) {
  const err = await res.json().catch(() => ({}))
  if (
    typeof err === "object" &&
    err &&
    "error" in err &&
    typeof err.error === "object" &&
    err.error &&
    "message" in err.error
  ) {
    return String(err.error.message)
  }
  return String(res.status)
}

export async function groqComplete(
  model: string,
  messages: ChatMessage[],
  maxTokens: number
): Promise<string> {
  const apiKey = nextGroqKey()

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
      const errMsg = await readGroqError(res)
      throw new ProviderError(`Groq ${res.status}: ${errMsg}`, { status: res.status })
    }

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new ProviderError("Empty response from Groq")
    }

    return content as string
  } catch (error) {
    throw ProviderError.fromUnknown(error, "Groq request failed")
  }
}
