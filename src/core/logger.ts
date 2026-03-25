import { appendText } from "./file-store.js";

export class Logger {
  constructor(private readonly filePath: string) {}

  info(message: string, context?: Record<string, unknown>): void {
    this.write("INFO", message, context);
  }

  warn(message: string, context?: Record<string, unknown>): void {
    this.write("WARN", message, context);
  }

  error(message: string, context?: Record<string, unknown>): void {
    this.write("ERROR", message, context);
  }

  private write(level: string, message: string, context?: Record<string, unknown>): void {
    const timestamp = new Date().toISOString();
    const serialized = context ? ` ${JSON.stringify(context)}` : "";
    const line = `[${timestamp}] ${level} ${message}${serialized}`;
    appendText(this.filePath, line);
    console.log(line);
  }
}
