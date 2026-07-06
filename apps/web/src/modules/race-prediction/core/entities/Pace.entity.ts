export type Pace = number & { readonly __brand: "Pace" };

export const Pace = {
  unsafe: (secondsPerKm: number): Pace => secondsPerKm as Pace,
};
