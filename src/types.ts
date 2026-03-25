export type LeadSource = "webhook" | "email" | "csv";

export interface RawLeadInput {
  companyName: string;
  contactName: string;
  email: string;
  website: string;
  source: LeadSource;
  message: string;
  geography?: string;
}

export interface LeadRecord extends RawLeadInput {
  leadId: string;
  receivedAt: string;
}

export interface EnrichedLead {
  companySize: "small" | "mid-market" | "enterprise";
  industry: string;
  employeeEstimate: number;
  region: string;
  techStack: string[];
  fitNotes: string[];
}

export interface LeadScore {
  total: number;
  fit: number;
  urgency: number;
  geography: number;
  intent: number;
  classification: "hot" | "warm" | "nurture" | "disqualified";
  reasons: string[];
}

export interface SecurityReview {
  promptInjectionDetected: boolean;
  suspiciousPatterns: string[];
  sanitizedMessage: string;
  riskyActionRequiresApproval: boolean;
  allowedTools: string[];
}

export interface CrmLead {
  crmId: string;
  companyName: string;
  contactName: string;
  email: string;
  website: string;
  source: LeadSource;
  score: number;
  classification: LeadScore["classification"];
  lastMessage: string;
  updatedAt: string;
}

export interface OutreachDraft {
  subject: string;
  body: string;
  sendRecommended: boolean;
  blockedReasons: string[];
}

export interface WorkflowResult {
  leadId: string;
  crmId?: string;
  classification: LeadScore["classification"];
  emailSent: boolean;
  approvalRequired: boolean;
  errors: string[];
}

export interface AppConfig {
  companyName: string;
  companyRegion: string;
  leadsCsvPath: string;
  approvalMode: "manual" | "auto";
  allowEmailAutosend: boolean;
  allowedEmailDomains: string[];
  allowedCrmActions: string[];
  outreachFromEmail: string;
  alertToEmail: string;
  crmDbPath: string;
  auditLogPath: string;
  appLogPath: string;
  sentEmailPath: string;
  alertLogPath: string;
  retryMaxAttempts: number;
  retryBaseDelayMs: number;
  simulateCrmFailures: number;
  simulateEmailFailures: number;
  simulateAlertFailures: number;
}
