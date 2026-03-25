import fs from "node:fs";
import path from "node:path";
import { loadConfig } from "../config/env.js";

async function run(): Promise<void> {
  process.env.ALLOWED_EMAIL_DOMAINS ??= "example.com,acme-industrial.com,globex.com";
  process.env.ALLOWED_CRM_ACTIONS ??= "createLead,updateLead";
  process.env.OUTREACH_FROM_EMAIL ??= "sales@northstarrevops.demo";
  process.env.ALERT_TO_EMAIL ??= "ops@northstarrevops.demo";
  process.env.SIMULATE_CRM_FAILURES ??= "1";
  process.env.SIMULATE_EMAIL_FAILURES ??= "0";
  process.env.SIMULATE_ALERT_FAILURES ??= "0";
  process.env.ALLOW_EMAIL_AUTOSEND ??= "false";
  process.env.APPROVAL_MODE ??= "manual";

  const runtimeDir = path.resolve(process.cwd(), "./data/runtime");
  fs.rmSync(runtimeDir, { recursive: true, force: true });

  const config = loadConfig();
  console.log("Demo runtime cleared.");
  console.log(`Audit log will be written to: ${config.auditLogPath}`);

  await import("../index.js");
}

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
