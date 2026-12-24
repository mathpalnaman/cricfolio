// The backend is a separate FastAPI repo (backend-for-cricfolio).
// In development Vite forwards /api to it, see vite.config.js.
const API_URL = import.meta.env?.VITE_API_URL || (import.meta.env?.DEV ? "/api" : "https://backend-for-cricfolio-1.onrender.com");

// Free hosting puts the server to sleep, and waking it takes about half a minute.
const TIMEOUT = 60000;

/** `offline` is true when the server is down or failing, and false when it refused what was sent. */
export class ApiError extends Error {
  constructor(message, offline) {
    super(message);
    this.offline = offline;
  }
}

/** The backend sends a sentence, or a list when a field is wrong. Only its own sentences are worth showing. */
function refusal(detail) {
  if (typeof detail === "string") return detail;
  const own = Array.isArray(detail) && detail.find((item) => item.msg?.startsWith("Value error, "));
  return own ? own.msg.slice(13) : "Some details were not accepted. Please check them.";
}

async function request(path, options) {
  let response;
  try {
    response = await fetch(API_URL + path, { signal: AbortSignal.timeout(TIMEOUT), ...options });
  } catch {
    throw new ApiError("The server could not be reached.", true);
  }
  if (response.status >= 500) throw new ApiError("The server has a problem right now.", true);
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(refusal(body?.detail), false);
  return body;
}

// Older tournaments have the organiser's number as the last line of the rules.
const NUMBER_LINE = /\s*WhatsApp: ([6-9]\d{9})\s*$/;
export function splitNumber(text, phone) {
  const inRules = text?.match(NUMBER_LINE)?.[1];
  if (phone && phone !== inRules) return { guidelines: text || "", whatsapp: phone };
  return { guidelines: (text || "").replace(NUMBER_LINE, ""), whatsapp: inRules };
}

function fromApi(t) {
  return {
    id: String(t.id),
    name: t.tournament_name,
    city: t.city,
    state: t.state,
    venue: t.stadium_park,
    organizer: t.organizer_name,
    start: t.start_date,
    end: t.end_date,
    category: t.category,
    ball: t.ball_type,
    format: t.match_style,
    ...splitNumber(t.guidelines, t.organizer_phone),
    banner: t.banner_url,
    entries: t.entry_count,
  };
}

/** "142/6", or "96" when everyone is out. */
const score = (runs, wickets, players) => (wickets === players - 1 ? String(runs) : `${runs}/${wickets}`);

export function fromMatch(m) {
  const match = { id: m.id, home: m.home_team, away: m.away_team, date: m.match_date, time: m.start_time, venue: m.venue };
  if (!m.winner) return match;
  return {
    ...match,
    homeScore: score(m.home_runs, m.home_wickets, m.players_per_side),
    homeOvers: m.home_overs,
    awayScore: score(m.away_runs, m.away_wickets, m.players_per_side),
    awayOvers: m.away_overs,
    winner: { home: m.home_team, away: m.away_team }[m.winner],
    tie: m.winner === "tie",
    margin: m.margin,
    by: m.margin_by,
  };
}

const fromRanking = (r) => ({ ...r, id: `${r.tournament_id}/${r.team}/${r.player_name}`.toLowerCase(), name: r.player_name, ballsBowled: r.balls_bowled });

export async function getTournaments() {
  const list = await request("/tournaments/");
  if (!Array.isArray(list)) throw new ApiError("The server has a problem right now.", true);
  return list.map(fromApi);
}

/** The key is the only way to manage the tournament later, and the server never sends it again. */
export async function createTournament({ whatsapp, guidelines, ...form }, banner) {
  const data = new FormData();
  Object.entries({ ...form, organizerPhone: whatsapp }).forEach(([name, value]) => data.append(name, value));
  if (guidelines.trim()) data.append("guidelines", guidelines);
  if (banner) data.append("banner", banner);
  const created = await request("/tournaments/", { method: "POST", body: data });
  return { tournament: fromApi(created), key: created.manage_key };
}

const sendJson = (path, body, method = "POST", headers) => request(path, { method, headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

export const sendMessage = ({ name, email, phone, message }) => sendJson("/contact", { name, email, phone: Number(phone), message });
export const enterTournament = (id, form) => sendJson(`/tournaments/${id}/entries`, form);
export const getMatches = async (tournamentId) => (await request(`/matches?limit=500${tournamentId ? `&tournament_id=${tournamentId}` : ""}`)).map(fromMatch);
export const getMatch = (id) => request(`/matches/${id}`);
export const getRankings = async (board) => (await request(`/rankings?board=${board}`)).map(fromRanking);

/** What only the organiser can do. */
export function organiser(id, key) {
  const headers = { "X-Manage-Key": key };
  const base = `/tournaments/${id}`;
  return {
    entries: () => request(`${base}/entries`, { headers }),
    removeEntry: (entry) => request(`${base}/entries/${entry}`, { method: "DELETE", headers }),
    addMatch: (match) => sendJson(`${base}/matches`, match, "POST", headers),
    saveResult: (match, result) => sendJson(`${base}/matches/${match}/result`, result, "PUT", headers),
    removeMatch: (match) => request(`${base}/matches/${match}`, { method: "DELETE", headers }),
  };
}
