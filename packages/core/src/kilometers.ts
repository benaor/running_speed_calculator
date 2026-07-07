import { positive } from "./positive";

export type Kilometers = number & { readonly __brand: "Kilometers" };

export const kilometers = (value: number): Kilometers =>
  positive(value, "kilometers") as Kilometers;
