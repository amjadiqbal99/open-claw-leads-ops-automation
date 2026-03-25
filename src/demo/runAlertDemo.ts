import fs from "node:fs";
import path from "node:path";
import { loadConfig } from "../config/env.js";

async function run(): Promise<void> {
  process.env.LEADS_CSV_PATH ??= "./data/demo-alert-lead.csv";
  process.env.ALLOWED_EMAIL_DOMAINS ??= "acme-industrial.com";
  process.env.ALLOWED_CRM_ACTIONS ??= "createLead,updateLead";
  process.env.OUTREACH_FROM_EMAIL ??= "sales@northstarrevops.demo";
  process.env.ALERT_TO_EMAIL ??= "ops@northstarrevops.demo";
  process.env.SIMULATE_CRM_FAILURES ??= "0";
  process.env.SIMULATE_EMAIL_FAILURES ??= "3";
  process.env.SIMULATE_ALERT_FAILURES ??= "0";
  process.env.ALLOW_EMAIL_AUTOSEND ??= "true";
  process.env.APPROVAL_MODE ??= "auto";

  const runtimeDir = path.resolve(process.cwd(), "./data/runtime");
  fs.rmSync(runtimeDir, { recursive: true, force: true });

  const config = loadConfig();
  console.log("Alert demo runtime cleared.");
  console.log(`Alert log will be written to: ${config.alertLogPath}`);

  await import("../index.js");
}

run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
