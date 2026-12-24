import test from "node:test";
import assert from "node:assert/strict";
import { splitNumber, withNumber } from "./api.js";

test("the organiser's number survives the trip through the rules", () => {
  for (const rules of ["", "Bring your own kit.", "Line one\n\nCall 9876543210 if late"]) {
    assert.deepEqual(splitNumber(withNumber(rules, "9123456780")), { guidelines: rules, whatsapp: "9123456780" });
  }
  assert.deepEqual(splitNumber(null), { guidelines: "", whatsapp: undefined });
  assert.deepEqual(splitNumber("WhatsApp: 123"), { guidelines: "WhatsApp: 123", whatsapp: undefined });
});
