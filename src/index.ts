import path from "node:path";
import { AuditTrail } from "./core/audit.js";
import { Logger } from "./core/logger.js";
import { loadConfig } from "./config/env.js";
import { loadLeadsFromCsv } from "./intake/csv-lead-source.js";
import { MockAlertService } from "./services/alerts/mock-alert.js";
import { MockCrmService } from "./services/crm/mock-crm.js";
import { MockEmailService } from "./services/email/mock-email.js";
import { MockEnrichmentService } from "./services/enrichment/mock-enrichment.js";
import { processLead } from "./workflows/lead-triage-workflow.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = new Logger(config.appLogPath);
  const audit = new AuditTrail(config.auditLogPath);

  const enrichment = new MockEnrichmentService(path.resolve(process.cwd(), "./data/mock-enrichment.json"));
  const crm = new MockCrmService(config.crmDbPath, config.simulateCrmFailures);
  const email = new MockEmailService(config.sentEmailPath, config.simulateEmailFailures);
  const alerts = new MockAlertService(config.alertLogPath, config.simulateAlertFailures);

  const leads = loadLeadsFromCsv(config.leadsCsvPath);

  for (const lead of leads) {
    const result = await processLead(lead, {
      config,
      logger,
      audit,
      enrichment,
      crm,
      email,
      alerts
    });
    logger.info("Lead processing completed", {
      leadId: result.leadId,
      crmId: result.crmId,
      classification: result.classification,
      emailSent: result.emailSent,
      approvalRequired: result.approvalRequired,
      errors: result.errors
    });
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exitCode = 1;
});
