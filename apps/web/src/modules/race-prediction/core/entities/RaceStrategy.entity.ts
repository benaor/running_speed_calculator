import type { DomainError } from "../errors/DomainError.error";
import { err, ok, type Result } from "../shared/Result";

export type RaceStrategy = { kind: "regular" } | { kind: "negative"; intensityPercent: number };

export const RaceStrategy = {
  regular: (): RaceStrategy => ({ kind: "regular" }),
  negative(intensityPercent: number): Result<RaceStrategy, DomainError> {
    if (!Number.isFinite(intensityPercent) || intensityPercent < 0 || intensityPercent > 25) {
      return err({ code: "INVALID_INTENSITY", message: "Entre 0 et 25 %." });
    }
    return ok({ kind: "negative", intensityPercent });
  },
};
