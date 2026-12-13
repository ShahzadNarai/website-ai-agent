export class ProviderError extends Error {
  readonly status?: number
  readonly code?: string

  constructor(message: string, options?: { status?: number; code?: string }) {
    super(message)
    this.name = "ProviderError"
    this.status = options?.status
    this.code = options?.code
  }

  static fromUnknown(error: unknown, prefix = ""): ProviderError {
    if (error instanceof ProviderError) return error

    if (error instanceof Error) {
      const cause = error.cause as { code?: string } | undefined
      const code = cause?.code
      const message = prefix ? `${prefix}: ${error.message}` : error.message
      return new ProviderError(message, { code })
    }

    return new ProviderError(prefix ? `${prefix}: ${String(error)}` : String(error))
  }
}
