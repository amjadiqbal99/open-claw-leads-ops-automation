import { config as loadEnv } from "dotenv";
import path from "node:path";
import { AppConfig } from "../types.js";

loadEnv();

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) {
    return fallback;
  }
  return value.toLowerCase() === "true";
}

function parseCsv(value: string | undefined): string[] {
  if (!value) {
    return [];
  }
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function resolveProjectPath(value: string): string {
  return path.resolve(process.cwd(), value);
}

export function loadConfig(): AppConfig {
  return {
    companyName: requireEnv("COMPANY_NAME", "Northstar RevOps"),
    companyRegion: requireEnv("COMPANY_REGION", "US"),
    leadsCsvPath: resolveProjectPath(requireEnv("LEADS_CSV_PATH", "./data/demo-leads.csv")),
    approvalMode: requireEnv("APPROVAL_MODE", "manual") === "auto" ? "auto" : "manual",
    allowEmailAutosend: parseBoolean(process.env.ALLOW_EMAIL_AUTOSEND, false),
    allowedEmailDomains: parseCsv(process.env.ALLOWED_EMAIL_DOMAINS),
    allowedCrmActions: parseCsv(process.env.ALLOWED_CRM_ACTIONS),
    outreachFromEmail: requireEnv("OUTREACH_FROM_EMAIL", "sales@example.com"),
    alertToEmail: requireEnv("ALERT_TO_EMAIL", "ops@example.com"),
    crmDbPath: resolveProjectPath(requireEnv("CRM_DB_PATH", "./data/runtime/mock-crm.json")),
    auditLogPath: resolveProjectPath(requireEnv("AUDIT_LOG_PATH", "./data/runtime/audit-log.jsonl")),
    appLogPath: resolveProjectPath(requireEnv("APP_LOG_PATH", "./data/runtime/app.log")),
    sentEmailPath: resolveProjectPath(requireEnv("SENT_EMAIL_PATH", "./data/runtime/sent-emails.jsonl")),
    alertLogPath: resolveProjectPath(requireEnv("ALERT_LOG_PATH", "./data/runtime/alerts.jsonl")),
    retryMaxAttempts: Number(requireEnv("RETRY_MAX_ATTEMPTS", "3")),
    retryBaseDelayMs: Number(requireEnv("RETRY_BASE_DELAY_MS", "250")),
    simulateCrmFailures: Number(requireEnv("SIMULATE_CRM_FAILURES", "0")),
    simulateEmailFailures: Number(requireEnv("SIMULATE_EMAIL_FAILURES", "0")),
    simulateAlertFailures: Number(requireEnv("SIMULATE_ALERT_FAILURES", "0"))
  };
}
