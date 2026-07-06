import { expect, test } from "bun:test";
import { render } from "@modules/shared/infrastructure/ui/test-utils/render";
import { screen } from "@testing-library/react";
import { PlanTable } from "./PlanTable";

test("renders one row per segment with formatted pace and cumulative time", () => {
  render(
    <PlanTable
      plan={[
        { km: 1, isPartial: false, paceSeconds: 270, cumulativeSeconds: 270 },
        { km: 2, isPartial: false, paceSeconds: 270, cumulativeSeconds: 540 },
      ]}
    />,
  );
  expect(screen.getAllByText("4:30").length).toBeGreaterThan(0);
  expect(screen.getByText("9:00")).toBeDefined();
});
