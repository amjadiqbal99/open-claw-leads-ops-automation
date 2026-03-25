import { AppConfig, LeadScore, SecurityReview } from "../types.js";

export interface ApprovalDecision {
  required: boolean;
  approved: boolean;
  reasons: string[];
}

export function evaluateApprovalGate(
  config: AppConfig,
  score: LeadScore,
  security: SecurityReview
): ApprovalDecision {
  const reasons: string[] = [];

  if (config.approvalMode === "manual") {
    reasons.push("manual_approval_mode");
  }

  if (security.riskyActionRequiresApproval) {
    reasons.push("security_flagged_message");
  }

  if (score.classification === "disqualified") {
    reasons.push("lead_disqualified");
  }

  const required = reasons.length > 0;
  const approved = !required;

  return {
    required,
    approved,
    reasons
  };
}
