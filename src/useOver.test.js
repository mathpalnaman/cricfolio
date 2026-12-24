import test from "node:test";
import assert from "node:assert/strict";
import { runsFor } from "./useOver.js";

test("the closer the hit is to the perfect moment, the more runs", () => {
  assert.deepEqual([0, 55, 56, 105, 160, 220, 221, 900].map(runsFor), [6, 6, 4, 4, 2, 1, null, null]);
});
