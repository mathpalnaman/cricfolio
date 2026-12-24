// Kept in this browser: the entries made here, tournaments hosted while the server was down,
// and the keys of tournaments hosted here.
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
export const savedKey = (id) => read("cricfolio-keys").find((item) => item.id === id)?.key;
export const saveKey = (id, key) => savedKey(id) === key || add("cricfolio-keys", { id, key });
