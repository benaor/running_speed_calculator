import { positive } from "./positive";

export type Pace = number & { readonly __brand: "Pace" }; // seconds per kilometer

export const pace = (value: number): Pace => positive(value, "pace") as Pace;
