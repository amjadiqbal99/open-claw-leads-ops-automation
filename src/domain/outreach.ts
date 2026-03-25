import { EnrichedLead, LeadRecord, LeadScore, OutreachDraft, SecurityReview } from "../types.js";

export function draftOutreachEmail(
  lead: LeadRecord,
  enriched: EnrichedLead,
  score: LeadScore,
  security: SecurityReview
): OutreachDraft {
  const blockedReasons: string[] = [];
  const sendRecommended = score.classification === "hot" || score.classification === "warm";

  if (security.promptInjectionDetected) {
    blockedReasons.push("security_review_failed");
  }

  if (score.classification === "disqualified") {
    blockedReasons.push("lead_disqualified");
  }

  const subject = `${lead.companyName} inbound lead follow-up`;
  const body = [
    `Hi ${lead.contactName},`,
    "",
    `Thanks for reaching out about improving inbound lead handling at ${lead.companyName}.`,
    `Based on your note, it sounds like the team is dealing with ${security.sanitizedMessage}.`,
    "",
    `We typically help ${enriched.companySize} ${enriched.industry.toLowerCase()} teams reduce manual triage, tighten CRM updates, and speed up first-touch follow-up.`,
    `Your lead score came in at ${score.total}/100, mainly because of ${score.reasons.slice(0, 2).join(" and ").toLowerCase() || "the firmographic fit"}.`,
    "",
    "If useful, I can share a short automation blueprint for routing leads, enforcing approval gates, and syncing activity into your CRM.",
    "",
    "Best,",
    "Northstar RevOps"
  ].join("\n");

  return {
    subject,
    body,
    sendRecommended,
    blockedReasons
  };
}
