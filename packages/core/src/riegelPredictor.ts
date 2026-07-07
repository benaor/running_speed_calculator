import type { Kilometers } from "./kilometers";
import { type Seconds, seconds } from "./seconds";

/** Riegel endurance exponent — the standard 1.06. */
const RIEGEL_EXPONENT = 1.06;

/** A recent race effort used as the prediction reference. */
export interface RaceReference {
  readonly distance: Kilometers;
  readonly time: Seconds;
}

/**
 * Riegel prediction: T2 = T1 × (D2 / D1) ^ exponent.
 * Estimates the time to cover `target` from a recent reference effort.
 * The exponent defaults to the standard 1.06.
 */
export const riegelPredictor = {
  predict(
    recent: RaceReference,
    target: Kilometers,
    options?: { readonly exponent?: number },
  ): Seconds {
    const exponent = options?.exponent ?? RIEGEL_EXPONENT;
    return seconds(recent.time * (target / recent.distance) ** exponent);
  },
};
