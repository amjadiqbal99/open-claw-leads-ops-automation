import { appendJsonLine } from "../../core/file-store.js";

export class MockAlertService {
  private failureBudget: number;

  constructor(
    private readonly filePath: string,
    simulatedFailures: number
  ) {
    this.failureBudget = simulatedFailures;
  }

  async sendAlert(channel: string, message: string, context: Record<string, unknown>): Promise<void> {
    if (this.failureBudget > 0) {
      this.failureBudget -= 1;
      throw new Error("Simulated alert transport failure");
    }

    appendJsonLine(this.filePath, {
      timestamp: new Date().toISOString(),
      channel,
      message,
      context
    });
  }
}
