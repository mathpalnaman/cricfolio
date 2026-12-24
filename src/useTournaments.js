import { useEffect, useState } from "react";
import { getTournaments } from "./api";
import { sampleTournaments } from "./data/mockData";
import { savedTournaments } from "./storage";

// Shared between pages, so moving around does not ask the server again.
let request = null;
let live = null;

/** status: "loading" and "offline" show sample tournaments, "live" shows the real ones. */
export default function useTournaments() {
  const [status, setStatus] = useState(live ? "live" : "loading");

  useEffect(() => {
    if (live) return;
    let mounted = true;
    request ??= getTournaments().then((list) => {
      live = list;
    });
    request
      .then(() => mounted && setStatus("live"))
      .catch(() => {
        request = null; // the next page tries again
        if (mounted) setStatus("offline");
      });
    return () => {
      mounted = false;
    };
  }, []);

  const tournaments = [...savedTournaments(), ...(status === "live" ? live : sampleTournaments)].sort((a, b) => a.start.localeCompare(b.start));
  return { tournaments, status };
}

/** Adds a tournament the server has just accepted. */
export function addLiveTournament(tournament) {
  if (live) live = [...live, tournament];
}
