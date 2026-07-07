// These smart constructors THROW (rather than return Result) on purpose: callers
// must validate raw input at their boundary (zod schema, form parsing) first,
// so a non-positive value here is a programmer error, not a user error.
export const positive = (value: number, label: string): number => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${label} must be a finite number > 0 (received ${value}).`);
  }
  return value;
};
