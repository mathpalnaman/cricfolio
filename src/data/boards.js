const rate = (p) => (p.runs / p.balls) * 100;
const economy = (p) => (p.conceded / p.ballsBowled) * 6;

/** Each one answers a question people ask, instead of a table of short forms. */
export const boards = {
  runs: { label: "Most runs", unit: "runs", value: (p) => p.runs, note: ["Highest {best} in {matches} matches", (p) => ({ best: p.highest, matches: p.matches })] },
  sixes: { label: "Most sixes", unit: "sixes", value: (p) => p.sixes, note: ["And {fours} fours in {matches} matches", (p) => ({ fours: p.fours, matches: p.matches })] },
  fast: { label: "Fastest scorers", unit: "runs per 100 balls", value: rate, show: (v) => Math.round(v), note: ["{runs} runs from {balls} balls", (p) => p] },
  wickets: { bowling: true, label: "Most wickets", unit: "wickets", value: (p) => p.wickets, note: ["In {matches} matches", (p) => p] },
  tight: { bowling: true, label: "Hardest to hit", unit: "runs per over", value: economy, show: (v) => v.toFixed(1), low: true, note: ["{wickets} wickets in {matches} matches", (p) => p] },
};
