import { evaluateApprovalGate } from "../core/approval.js";
import { AuditTrail } from "../core/audit.js";
import { Logger } from "../core/logger.js";
import { withRetry } from "../core/retry.js";
import { isAllowedEmailDomain, reviewLeadMessage } from "../core/security.js";
import { draftOutreachEmail } from "../domain/outreach.js";
import { scoreLead } from "../domain/scoring.js";
import { MockAlertService } from "../services/alerts/mock-alert.js";
import { MockCrmService } from "../services/crm/mock-crm.js";
import { MockEmailService } from "../services/email/mock-email.js";
import { MockEnrichmentService } from "../services/enrichment/mock-enrichment.js";
import { AppConfig, LeadRecord, WorkflowResult } from "../types.js";

export interface WorkflowDependencies {
  config: AppConfig;
  logger: Logger;
  audit: AuditTrail;
  enrichment: MockEnrichmentService;
  crm: MockCrmService;
  email: MockEmailService;
  alerts: MockAlertService;
}

export async function processLead(
  lead: LeadRecord,
  dependencies: WorkflowDependencies
): Promise<WorkflowResult> {
  const { config, logger, audit, enrichment, crm, email, alerts } = dependencies;
  const errors: string[] = [];

  logger.info("Lead received", { leadId: lead.leadId, source: lead.source, email: lead.email });
  audit.record("lead_received", { lead });

  try {
    const security = reviewLeadMessage(lead.message);
    audit.record("security_review_completed", {
      leadId: lead.leadId,
      promptInjectionDetected: security.promptInjectionDetected,
      suspiciousPatterns: security.suspiciousPatterns
    });

    const enriched = await withRetry(
      "enrichment",
      config.retryMaxAttempts,
      config.retryBaseDelayMs,
      logger,
      async () => enrichment.enrichLead(lead)
    );
    audit.record("lead_enriched", { leadId: lead.leadId, enriched });

    const score = scoreLead(lead, enriched);
    audit.record("lead_scored", { leadId: lead.leadId, score });

    const crmRecord = await withRetry(
      "crm_upsert",
      config.retryMaxAttempts,
      config.retryBaseDelayMs,
      logger,
      async () => crm.upsertLead(lead, score, security.sanitizedMessage)
    );
    logger.info("CRM upsert completed", { leadId: lead.leadId, crmId: crmRecord.crmId });
    audit.record("crm_upsert_completed", { leadId: lead.leadId, crmId: crmRecord.crmId });

    const draft = draftOutreachEmail(lead, enriched, score, security);
    audit.record("outreach_drafted", {
      leadId: lead.leadId,
      subject: draft.subject,
      sendRecommended: draft.sendRecommended,
      blockedReasons: draft.blockedReasons
    });

    const approval = evaluateApprovalGate(config, score, security);
    audit.record("approval_evaluated", { leadId: lead.leadId, approval });

    const safeToSend =
      config.allowEmailAutosend &&
      draft.sendRecommended &&
      draft.blockedReasons.length === 0 &&
      approval.approved &&
      isAllowedEmailDomain(lead.email, config.allowedEmailDomains);

    if (safeToSend) {
      await withRetry(
        "email_send",
        config.retryMaxAttempts,
        config.retryBaseDelayMs,
        logger,
        async () => email.sendEmail(lead.email, config.outreachFromEmail, draft)
      );
      logger.info("Outreach email sent", { leadId: lead.leadId, to: lead.email });
      audit.record("email_sent", { leadId: lead.leadId, to: lead.email });
    } else {
      const blockedReasons = [
        ...draft.blockedReasons,
        ...(approval.required ? approval.reasons : []),
        ...(isAllowedEmailDomain(lead.email, config.allowedEmailDomains) ? [] : ["email_domain_not_allowlisted"]),
        ...(config.allowEmailAutosend ? [] : ["autosend_disabled"])
      ];
      logger.warn("Outreach email held", { leadId: lead.leadId, blockedReasons });
      audit.record("email_held", { leadId: lead.leadId, blockedReasons, draft });
    }

    return {
      leadId: lead.leadId,
      crmId: crmRecord.crmId,
      classification: score.classification,
      emailSent: safeToSend,
      approvalRequired: approval.required,
      errors
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errors.push(message);
    logger.error("Workflow failed", { leadId: lead.leadId, error: message });
    audit.record("workflow_failed", { leadId: lead.leadId, error: message });

    try {
      await alerts.sendAlert("email", "Lead triage workflow failed repeatedly", {
        leadId: lead.leadId,
        notify: config.alertToEmail,
        error: message
      });
      audit.record("failure_alert_sent", { leadId: lead.leadId, error: message });
    } catch (alertError) {
      logger.error("Failed to send alert", {
        leadId: lead.leadId,
        error: alertError instanceof Error ? alertError.message : String(alertError)
      });
    }

    return {
      leadId: lead.leadId,
      classification: "disqualified",
      emailSent: false,
      approvalRequired: true,
      errors
    };
  }
}
