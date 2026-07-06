import { expect, test } from "bun:test";
import { render } from "@modules/shared/infrastructure/ui/test-utils/render";
import { fireEvent, screen } from "@testing-library/react";
import { FormField } from "./FormField";

test("renders label and forwards input changes", () => {
  let captured = "";
  render(
    <FormField
      label="Distance"
      value="10"
      onChange={(v) => {
        captured = v;
      }}
    />,
  );
  const input = screen.getByLabelText("Distance") as HTMLInputElement;
  expect(input.value).toBe("10");
  fireEvent.change(input, { target: { value: "12" } });
  expect(captured).toBe("12");
});

test("shows an error message when provided", () => {
  render(<FormField label="Temps" value="" onChange={() => {}} error="Format invalide" />);
  expect(screen.getByText("Format invalide")).toBeDefined();
});
