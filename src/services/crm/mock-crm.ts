import { readJsonFile, writeJsonFile } from "../../core/file-store.js";
import { CrmLead, LeadRecord, LeadScore } from "../../types.js";

interface MockCrmDatabase {
  leads: CrmLead[];
}

export class MockCrmService {
  private failureBudget: number;

  constructor(
    private readonly dbPath: string,
    simulatedFailures: number
  ) {
    this.failureBudget = simulatedFailures;
  }

  async upsertLead(lead: LeadRecord, score: LeadScore, sanitizedMessage: string): Promise<CrmLead> {
    if (this.failureBudget > 0) {
      this.failureBudget -= 1;
      throw new Error("Simulated CRM transient failure");
    }

    const db = readJsonFile<MockCrmDatabase>(this.dbPath, { leads: [] });
    const existing = db.leads.find((record) => record.email.toLowerCase() === lead.email.toLowerCase());

    if (existing) {
      existing.companyName = lead.companyName;
      existing.contactName = lead.contactName;
      existing.website = lead.website;
      existing.source = lead.source;
      existing.score = score.total;
      existing.classification = score.classification;
      existing.lastMessage = sanitizedMessage;
      existing.updatedAt = new Date().toISOString();
      writeJsonFile(this.dbPath, db);
      return existing;
    }

    const created: CrmLead = {
      crmId: `crm-${db.leads.length + 1}`,
      companyName: lead.companyName,
      contactName: lead.contactName,
      email: lead.email,
      website: lead.website,
      source: lead.source,
      score: score.total,
      classification: score.classification,
      lastMessage: sanitizedMessage,
      updatedAt: new Date().toISOString()
    };

    db.leads.push(created);
    writeJsonFile(this.dbPath, db);
    return created;
  }
}
