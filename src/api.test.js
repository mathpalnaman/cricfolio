import test from "node:test";
import assert from "node:assert/strict";
import { fromMatch, splitNumber } from "./api.js";

test("the organiser's number survives the trip through the rules", () => {
  for (const rules of ["", "Bring your own kit.", "Line one\n\nCall 9876543210 if late"]) {
    const old = `${rules}\n\nWhatsApp: 9123456780`.trim();
    assert.deepEqual(splitNumber(old), { guidelines: rules, whatsapp: "9123456780" });
    assert.deepEqual(splitNumber(old, "9123456780"), { guidelines: rules, whatsapp: "9123456780" });
    assert.deepEqual(splitNumber(old, "9000000000"), { guidelines: old, whatsapp: "9000000000" });
  }
  assert.deepEqual(splitNumber(null), { guidelines: "", whatsapp: undefined });
  assert.deepEqual(splitNumber("WhatsApp: 123"), { guidelines: "WhatsApp: 123", whatsapp: undefined });
});

test("a match from the server reads like one on the page", () => {
  const match = { id: 1, home_team: "Reds", away_team: "Blues", match_date: "2026-12-27", start_time: "08:00:00", venue: "Ground 1", winner: null };
  assert.deepEqual(fromMatch(match), { id: 1, home: "Reds", away: "Blues", date: "2026-12-27", time: "08:00:00", venue: "Ground 1" });
  const played = { ...match, players_per_side: 8, home_runs: 96, home_wickets: 7, home_overs: "9.2", away_runs: 97, away_wickets: 3, away_overs: "8", winner: "away", margin: 4, margin_by: "wickets" };
  const { homeScore, awayScore, winner, tie } = fromMatch(played);
  assert.deepEqual([homeScore, awayScore, winner, tie], ["96", "97/3", "Blues", false]); // 7 of 8 out is all out
  assert.deepEqual([fromMatch({ ...played, winner: "tie" }).winner, fromMatch({ ...played, winner: "tie" }).tie], [undefined, true]);
});
