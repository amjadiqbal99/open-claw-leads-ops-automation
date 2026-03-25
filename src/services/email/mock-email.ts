import { appendJsonLine } from "../../core/file-store.js";
import { OutreachDraft } from "../../types.js";

export class MockEmailService {
  private failureBudget: number;

  constructor(
    private readonly filePath: string,
    simulatedFailures: number
  ) {
    this.failureBudget = simulatedFailures;
  }

  async sendEmail(to: string, from: string, draft: OutreachDraft): Promise<void> {
    if (this.failureBudget > 0) {
      this.failureBudget -= 1;
      throw new Error("Simulated email delivery failure");
    }

    appendJsonLine(this.filePath, {
      timestamp: new Date().toISOString(),
      to,
      from,
      subject: draft.subject,
      body: draft.body
    });
  }
}
