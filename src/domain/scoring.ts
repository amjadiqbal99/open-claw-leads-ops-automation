import { EnrichedLead, LeadRecord, LeadScore } from "../types.js";

export function scoreLead(lead: LeadRecord, enriched: EnrichedLead): LeadScore {
  const reasons: string[] = [];

  let fit = 0;
  if (["mid-market", "enterprise"].includes(enriched.companySize)) {
    fit += 35;
    reasons.push("Target company size");
  } else {
    fit += 15;
  }

  if (/crm|automation|lead routing|follow-up/i.test(lead.message)) {
    fit += 20;
    reasons.push("Problem matches service offering");
  }

  let urgency = 10;
  if (/this week|urgent|asap|immediately/i.test(lead.message)) {
    urgency = 25;
    reasons.push("Urgent timeline detected");
  }

  let geography = 10;
  if (["US", "Canada", "UK"].includes(enriched.region)) {
    geography = 15;
    reasons.push("Supported region");
  }

  let intent = 10;
  if (/book a call|demo|pricing|proposal|ready to move/i.test(lead.message)) {
    intent = 25;
    reasons.push("High commercial intent");
  }

  const total = fit + urgency + geography + intent;
  const classification =
    total >= 85 ? "hot" :
    total >= 65 ? "warm" :
    total >= 40 ? "nurture" :
    "disqualified";

  return {
    total,
    fit,
    urgency,
    geography,
    intent,
    classification,
    reasons
  };
}
