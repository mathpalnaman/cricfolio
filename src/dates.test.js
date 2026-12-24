import test from "node:test";
import assert from "node:assert/strict";
import { dateRange, startsIn, toISO, weekend } from "./dates.js";

test("toISO uses the local day", () => {
  assert.equal(toISO(new Date(2026, 0, 5, 0, 30)), "2026-01-05");
  assert.equal(toISO(new Date(2026, 11, 31, 23, 59)), "2026-12-31");
});

test("weekends: fixtures are never in the past and results never in the future", () => {
  for (let day = 1; day <= 7; day++) {
    const today = new Date(2026, 5, day);
    assert.equal(new Date(`${weekend(0, "sat", today)}T00:00`).getDay(), 6);
    assert.equal(new Date(`${weekend(0, "sun", today)}T00:00`).getDay(), 0);
    assert.ok(weekend(0, "sat", today) >= toISO(today));
    assert.ok(weekend(-1, "sun", today) <= toISO(today));
  }
});

test("dateRange covers one day, one month and two months", () => {
  assert.match(dateRange("2026-01-03", "2026-01-11"), /^3\W+11 Jan$/);
  assert.match(dateRange("2026-01-31", "2026-02-08"), /^31 Jan\W+8 Feb$/);
  assert.equal(dateRange("2026-01-03", "2026-01-03"), "3 Jan");
});

test("startsIn counts days, whatever the time is", () => {
  const night = new Date(2026, 0, 31, 23, 50);
  assert.equal(startsIn("2026-01-31", night), "today");
  assert.equal(startsIn("2026-02-01", night), "tomorrow");
  assert.equal(startsIn("2026-02-09", night), "in 9 days");
  assert.equal(startsIn("2026-01-30", night), null);
});
