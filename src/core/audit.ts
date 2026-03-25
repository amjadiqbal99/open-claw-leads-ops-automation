import { appendJsonLine } from "./file-store.js";

export class AuditTrail {
  constructor(private readonly filePath: string) {}

  record(eventType: string, payload: Record<string, unknown>): void {
    appendJsonLine(this.filePath, {
      timestamp: new Date().toISOString(),
      eventType,
      payload
    });
  }
}
