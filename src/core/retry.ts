import { Logger } from "./logger.js";

export async function withRetry<T>(
  taskName: string,
  attempts: number,
  baseDelayMs: number,
  logger: Logger,
  fn: (attempt: number) => Promise<T>
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      logger.warn(`Retryable failure in ${taskName}`, {
        attempt,
        attempts,
        error: error instanceof Error ? error.message : String(error)
      });
      if (attempt < attempts) {
        const delayMs = baseDelayMs * (2 ** (attempt - 1));
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(`${taskName} failed after retries`);
}
