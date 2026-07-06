import type { DomainError } from "../errors/DomainError.error";
import { err, ok, type Result } from "../shared/Result";

export type Duration = number & { readonly __brand: "Duration" };

export const Duration = {
  parse(text: string): Result<Duration, DomainError> {
    const m = String(text)
      .trim()
      .match(/^(?:(\d{1,2}):)?([0-5]?\d):([0-5]?\d)$/);
    if (!m) {
      return err({ code: "INVALID_TIME", message: "Format attendu hh:mm:ss (ex. 00:45:00)." });
    }
    const hours = m[1] ? Number.parseInt(m[1], 10) : 0;
    const minutes = Number.parseInt(m[2] as string, 10);
    const seconds = Number.parseInt(m[3] as string, 10);
    const total = hours * 3600 + minutes * 60 + seconds;
    if (total <= 0) {
      return err({ code: "INVALID_TIME", message: "Format attendu hh:mm:ss (ex. 00:45:00)." });
    }
    return ok(total as Duration);
  },
  unsafe: (seconds: number): Duration => seconds as Duration,
};
