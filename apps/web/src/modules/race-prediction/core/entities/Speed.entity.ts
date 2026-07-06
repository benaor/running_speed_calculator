import type { DomainError } from "../errors/DomainError.error";
import { err, ok, type Result } from "../shared/Result";

export type Speed = number & { readonly __brand: "Speed" };

export const Speed = {
  of(kmh: number): Result<Speed, DomainError> {
    if (!Number.isFinite(kmh) || kmh <= 0) {
      return err({ code: "INVALID_SPEED", message: "Vitesse invalide." });
    }
    return ok(kmh as Speed);
  },
  unsafe: (kmh: number): Speed => kmh as Speed,
};
