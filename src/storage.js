// Entries kept in this browser. Used for player entries (the backend has no endpoint for them yet)
// and for tournaments hosted while the server is down.
function read(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list.filter((item) => item && typeof item === "object") : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses to save, for example in private mode. */
function add(key, item) {
  try {
    localStorage.setItem(key, JSON.stringify([item, ...read(key)]));
    return true;
  } catch {
    return false;
  }
}

export const savedTournaments = () => read("cricfolio-tournaments").filter((t) => t.id && t.name && t.start && t.end);
export const saveTournament = (tournament) => add("cricfolio-tournaments", tournament);
export const savedEntries = () => read("cricfolio-entries");
export const saveEntry = (entry) => add("cricfolio-entries", entry);
