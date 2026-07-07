import type { DomainError } from "./errors";
import { err, ok, type Result } from "./result";
import { type Seconds, seconds } from "./seconds";

const pad = (n: number): string => String(n).padStart(2, "0");

const INVALID_TIME: DomainError = {
  code: "INVALID_TIME",
  message: "Expected hh:mm:ss or mm:ss with a positive total.",
};

export const time = {
  /**
   * Parse a running time written as "hh:mm:ss" or "mm:ss" into seconds.
   * Hours are optional; minutes and seconds must be in 0..59.
   * Fails on malformed input or a non-positive total with a structured
   * domain error — user-facing copy belongs to the UI layers.
   */
  parse(text: string): Result<Seconds, DomainError> {
    const match = String(text)
      .trim()
      .match(/^(?:(\d{1,2}):)?([0-5]?\d):([0-5]?\d)$/);
    if (!match) {
      return err(INVALID_TIME);
    }
    const hours = match[1] ? Number.parseInt(match[1], 10) : 0;
    const minutes = Number.parseInt(match[2] as string, 10);
    const secs = Number.parseInt(match[3] as string, 10);
    const total = hours * 3600 + minutes * 60 + secs;
    return total > 0 ? ok(seconds(total)) : err(INVALID_TIME);
  },

  /**
   * Format a number of seconds for display: "h:mm:ss" when there is at least
   * one hour, otherwise "m:ss". Rounds to the nearest second.
   * Inverse of parse for canonical inputs.
   */
  format(totalSeconds: number): string {
    const s = Math.round(totalSeconds);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return h > 0 ? `${h}:${pad(m)}:${pad(ss)}` : `${m}:${pad(ss)}`;
  },
};
