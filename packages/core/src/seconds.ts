import { positive } from "./positive";

export type Seconds = number & { readonly __brand: "Seconds" };

export const seconds = (value: number): Seconds => positive(value, "seconds") as Seconds;
