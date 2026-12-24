import { useEffect, useState } from "react";
import { getMatches, getRankings } from "./api";
import { boards } from "./data/boards";
import { fixtures, players, results } from "./data/mockData";
import { toISO } from "./dates";

// Answers are shared between pages, so moving around does not ask the server again.
const answers = new Map();
const requests = new Map();

/** Call after changing something on the server. */
export function forgetAnswers() {
  answers.clear();
  requests.clear();
}

/** The server's list, or undefined while it is loading, failing or not asked for. */
function useList(key, load) {
  const [, update] = useState();
  useEffect(() => {
    if (!key || answers.has(key)) return;
    let mounted = true;
    if (!requests.has(key)) {
      const request = load().then((list) => requests.get(key) === request && answers.set(key, list));
      requests.set(key, request);
    }
    requests
      .get(key)
      .then(() => mounted && update({}))
      .catch(() => requests.delete(key)); // the next page tries again
    return () => {
      mounted = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps -- the key says what is loaded
  return answers.get(key);
}

/** Every match, or those of one tournament. `sample` is true until there are real ones. */
export function useMatches(tournament) {
  const asked = !tournament || /^\d+$/.test(tournament);
  const list = useList(asked && `matches ${tournament ?? ""}`, () => getMatches(tournament));
  if (!list?.length) return { coming: fixtures, played: results, sample: true };
  const today = toISO(new Date());
  const done = (match) => match.winner || match.tie || match.date < today;
  return { coming: list.filter((match) => !done(match)).reverse(), played: list.filter(done), sample: false }; // the server sends the newest first
}

function samplePlayers(board) {
  const { value, low, bowling } = boards[board];
  return players
    .filter((p) => (bowling ? p.ballsBowled >= 60 : p.balls >= 40)) // enough balls for the numbers to mean something
    .sort((a, b) => (value(b) - value(a)) * (low ? -1 : 1))
    .map((player, i) => ({ ...player, rank: i + 1 }));
}

/** Runs decide whether there are real players, because the other boards can be empty early in a season. */
export function useRankings(board) {
  const scorers = useList("rankings runs", () => getRankings("runs"));
  const list = useList(`rankings ${board}`, () => getRankings(board));
  if (!scorers?.length) return { players: samplePlayers(board), sample: true };
  return { players: list ?? [], sample: false };
}
