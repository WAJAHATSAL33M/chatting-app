import test from "node:test";
import assert from "node:assert/strict";
import { dayNumber, daysUntil } from "../couple/model.ts";

test("countdowns handle today, past dates, future start dates and annual leap dates", () => {
  assert.equal(daysUntil("2026-12-11", false, "2026-12-11"), 0);
  assert.equal(daysUntil("2026-12-10", false, "2026-12-11"), null);
  assert.equal(daysUntil("2028-02-29", true, "2027-02-27"), 367);
  assert.equal(daysUntil("2024-02-29", true, "2027-02-27"), 1);
  assert.equal(dayNumber("2026-02-30"), null);
});
