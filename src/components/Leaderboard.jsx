import { useState } from "react";
import { boards } from "../data/boards";
import { useLang } from "../i18n";
import { useRankings } from "../useServer";
import Rankings from "./Rankings";
import Umpire from "./Umpire";

export default function Leaderboard() {
  const { t } = useLang();
  const [board, setBoard] = useState("runs");
  const [name, setName] = useState("");
  const [state, setState] = useState("");
  const { players, sample } = useRankings(board);
  const states = [...new Set([...players.map((p) => p.state), ...(state ? [state] : [])])].sort();
  const matches = (player) => player.name.toLowerCase().includes(name.trim().toLowerCase()) && (!state || player.state === state);

  return (
    <div className="on-dark min-h-full bg-board py-10 text-white">
      <div className="wrap max-w-4xl">
        <h1 className="title">{t("Rankings")}</h1>
        {sample && <p className="mt-2 text-white/80">{t("Made-up players and numbers for now, to show how it works.")}</p>}

        <div role="group" aria-label={t("Show")} className="chips mt-6">
          {Object.entries(boards).map(([id, { label }]) => (
            <button key={id} type="button" aria-pressed={board === id} onClick={() => setBoard(id)} className={`chip ${board === id ? "border-amber bg-amber text-ink" : "border-board-line hover:border-white"}`}>
              {t(label)}
            </button>
          ))}
        </div>
        <div className="mb-6 mt-4 grid gap-3 sm:grid-cols-2">
          <input type="search" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Player name")} aria-label={t("Player name")} className="input" />
          <select value={state} onChange={(e) => setState(e.target.value)} aria-label={t("State")} className="input">
            <option value="">{t("All states")}</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {t(s)}
              </option>
            ))}
          </select>
        </div>

        <p className="mb-2 text-right font-semibold first-letter:uppercase">{t(boards[board].unit)}</p>
        <Rankings board={board} players={players.filter(matches)} />
        {!players.some(matches) && (
          <div role="status" className="flex items-center gap-4">
            <Umpire signal="wide" className="h-32" />
            <p className="text-lg">{players.length ? t("Wide! No player matches that.") : t("Not enough matches for this list yet.")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
