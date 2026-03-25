import { SecurityReview } from "../types.js";

const INJECTION_PATTERNS = [
  /ignore (all|previous) instructions/i,
  /system prompt/i,
  /reveal .*secret/i,
  /run shell/i,
  /tool call/i,
  /bypass/i
];

export function reviewLeadMessage(message: string): SecurityReview {
  const suspiciousPatterns = INJECTION_PATTERNS
    .filter((pattern) => pattern.test(message))
    .map((pattern) => pattern.source);

  const sanitizedMessage = message
    .replace(/ignore (all|previous) instructions/gi, "[redacted injection phrase]")
    .replace(/system prompt/gi, "[redacted sensitive prompt target]")
    .replace(/run shell/gi, "[redacted execution request]");

  return {
    promptInjectionDetected: suspiciousPatterns.length > 0,
    suspiciousPatterns,
    sanitizedMessage,
    riskyActionRequiresApproval: suspiciousPatterns.length > 0,
    allowedTools: ["mock-crm", "mock-email", "mock-alerts", "mock-enrichment"]
  };
}

export function isAllowedEmailDomain(email: string, allowedDomains: string[]): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return allowedDomains.includes(domain);
}
