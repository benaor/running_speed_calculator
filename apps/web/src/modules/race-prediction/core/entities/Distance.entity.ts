import type { DomainError } from "../errors/DomainError.error";
import { err, ok, type Result } from "../shared/Result";

export type Distance = number & { readonly __brand: "Distance" };

export const Distance = {
  of(km: number): Result<Distance, DomainError> {
    if (!Number.isFinite(km) || km <= 0) {
      return err({ code: "INVALID_DISTANCE", message: "Distance invalide (doit être > 0)." });
    }
    return ok(km as Distance);
  },
  unsafe: (km: number): Distance => km as Distance,
};
