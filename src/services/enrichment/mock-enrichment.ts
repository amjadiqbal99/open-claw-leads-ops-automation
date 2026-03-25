import fs from "node:fs";
import path from "node:path";
import { EnrichedLead, LeadRecord } from "../../types.js";

const fallbackData: Record<string, EnrichedLead> = {
  "acme-industrial.com": {
    companySize: "mid-market",
    industry: "Industrial Services",
    employeeEstimate: 180,
    region: "US",
    techStack: ["HubSpot", "Slack", "QuickBooks"],
    fitNotes: ["Sales-led growth motion", "Multiple inbound channels", "Manual CRM handoffs"]
  },
  "globex.co.uk": {
    companySize: "enterprise",
    industry: "Manufacturing",
    employeeEstimate: 950,
    region: "UK",
    techStack: ["Salesforce", "Zendesk", "SAP"],
    fitNotes: ["Cross-border lead routing", "Existing CRM maturity", "Large team approval needs"]
  },
  "promptattack.biz": {
    companySize: "small",
    industry: "Unknown",
    employeeEstimate: 12,
    region: "Unknown",
    techStack: ["Unknown"],
    fitNotes: ["Sparse firmographic signal", "High-risk message content"]
  }
};

export class MockEnrichmentService {
  private readonly records: Record<string, EnrichedLead>;

  constructor(dataFilePath?: string) {
    if (dataFilePath && fs.existsSync(dataFilePath)) {
      this.records = JSON.parse(fs.readFileSync(path.resolve(dataFilePath), "utf8")) as Record<string, EnrichedLead>;
      return;
    }
    this.records = fallbackData;
  }

  async enrichLead(lead: LeadRecord): Promise<EnrichedLead> {
    const domain = lead.website.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return this.records[domain] ?? {
      companySize: "small",
      industry: "General B2B",
      employeeEstimate: 40,
      region: lead.geography ?? "Unknown",
      techStack: ["Google Workspace"],
      fitNotes: ["Fallback enrichment profile"]
    };
  }
}
