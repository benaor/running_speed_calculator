import { expect, test } from "bun:test";
import { render } from "@modules/shared/infrastructure/ui/test-utils/render";
import { fireEvent, screen } from "@testing-library/react";
import { PacePredictorPage } from "./PacePredictorPage";

test("shows empty state, then a predicted time after calculating", () => {
  render(<PacePredictorPage />);
  expect(screen.getByText(/Ton temps prédit apparaîtra ici/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Calculer" }));
  // default 10k 45:00 → half-marathon ≈ 1h39:18 (Riegel exp 1.06)
  expect(screen.getByText(/1h39:18/)).toBeDefined();
  expect(screen.getByText(/Allures d'entraînement/)).toBeDefined();
});

test("surfaces a field error for an invalid time", () => {
  render(<PacePredictorPage />);
  const input = screen.getByLabelText("Temps réalisé (hh:mm:ss)") as HTMLInputElement;
  fireEvent.change(input, { target: { value: "nope" } });
  fireEvent.click(screen.getByRole("button", { name: "Calculer" }));
  expect(screen.getByText("Format attendu hh:mm:ss (ex. 00:45:00).")).toBeDefined();
});
