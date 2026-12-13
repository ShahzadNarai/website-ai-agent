const UPPERCASE_TERMS = new Map<string, string>([
  ["saas", "SaaS"],
  ["ui", "UI"],
  ["ux", "UX"],
  ["api", "API"],
  ["crm", "CRM"],
  ["hr", "HR"],
  ["otp", "OTP"],
])

export function toDisplayTitleCase(value: string) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .split(/(\s+|\/|-)/)
    .map((part) => {
      const lower = part.toLowerCase()

      if (UPPERCASE_TERMS.has(lower)) {
        return UPPERCASE_TERMS.get(lower) || part
      }

      if (/^\s+$/.test(part) || part === "/" || part === "-") {
        return part
      }

      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join("")
}

export function normalizePageName(value: string) {
  return toDisplayTitleCase(value.replace(/\s*\/\s*/g, "/"))
}
