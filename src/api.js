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

async function request(path, options) {
  let response;
  try {
    response = await fetch(API_URL + path, { signal: AbortSignal.timeout(TIMEOUT), ...options });
  } catch {
    throw new ApiError("The server could not be reached.", true);
  }
  if (response.status >= 500) throw new ApiError("The server has a problem right now.", true);
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(typeof body?.detail === "string" ? body.detail : "Some details were not accepted. Please check them.", false);
  return body;
}

// The backend has no column for the organiser's number, so it travels as the last line of the rules.
// shortcut: anyone can type such a line into the rules, move it to its own column when the backend gets one
const NUMBER_LINE = /\s*WhatsApp: ([6-9]\d{9})\s*$/;
export const withNumber = (rules, number) => `${rules.trim()}\n\nWhatsApp: ${number}`.trim();
export const splitNumber = (text) => ({ guidelines: (text || "").replace(NUMBER_LINE, ""), whatsapp: text?.match(NUMBER_LINE)?.[1] });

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
    ...splitNumber(t.guidelines),
    banner: t.banner_url,
  };
}

export async function getTournaments() {
  const list = await request("/tournaments/");
  if (!Array.isArray(list)) throw new ApiError("The server has a problem right now.", true);
  return list.map(fromApi);
}

export async function createTournament({ whatsapp, ...form }, banner) {
  const data = new FormData();
  Object.entries({ ...form, guidelines: withNumber(form.guidelines, whatsapp) }).forEach(([key, value]) => data.append(key, value));
  if (banner) data.append("banner", banner);
  return fromApi(await request("/tournaments/", { method: "POST", body: data }));
}

export function sendMessage({ name, email, phone, message }) {
  return request("/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, phone: Number(phone), message }),
  });
}
