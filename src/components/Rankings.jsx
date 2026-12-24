import { motion } from "framer-motion";
import { boards } from "../data/boards";
import { players, teams } from "../data/mockData";
import { useLang } from "../i18n";
import TeamBadge from "./TeamBadge";

/** Digits on hanging plates, like a ground's manual scoreboard. A plate flips when its digit changes. */
function Plates({ text }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {[...String(text)].map((char, i) => (
        <span key={`${i}${char}`} className={`plate grid h-11 place-items-center font-display text-3xl font-bold ${char === "." ? "w-2" : "w-7 rounded-sm bg-ink text-white shadow-[inset_0_-1px_0_#000,inset_0_1px_0_#4b525b]"}`}>
          {char}
        </span>
      ))}
    </span>
  );
}

export default function Rankings({ board = "runs", filter = () => true, limit }) {
  const { t } = useLang();
  const { value, show = String, low, unit, note } = boards[board];
  const bowling = board === "wickets" || board === "tight";
  const rows = players
    .filter((p) => (bowling ? p.ballsBowled >= 60 : p.balls >= 40)) // enough balls for the numbers to mean something
    .sort((a, b) => (value(b) - value(a)) * (low ? -1 : 1))
    .map((player, i) => ({ player, rank: i + 1 })) // ranked before filtering, so a search keeps the real position
    .filter(({ player }) => filter(player))
    .slice(0, limit);

  return (
    <ol className="space-y-2">
      {rows.map(({ player, rank }) => (
        <motion.li key={player.id} layout transition={{ type: "spring", stiffness: 260, damping: 28 }} className="flex items-center gap-3 rounded bg-board-light py-2.5 pl-3 pr-3 sm:gap-4 sm:pr-4">
          <span className={`w-7 text-center font-display text-3xl font-extrabold ${rank === 1 ? "text-amber" : "text-white"}`}>{rank}</span>
          <TeamBadge team={player.team} className="h-10" />
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block text-lg font-semibold">{player.name}</span>
            <span className="block text-sm text-white/80">{t(note[0], note[1](player))}</span>
            <span className="hidden text-sm text-white/80 sm:block">
              {teams[player.team].name}, {t(player.state)}
            </span>
          </span>
          <span className="text-center">
            <span className="sr-only">
              {show(value(player))} {t(unit)}
            </span>
            <span className="flex justify-center">
              <Plates text={show(value(player))} />
            </span>
          </span>
        </motion.li>
      ))}
    </ol>
  );
}
