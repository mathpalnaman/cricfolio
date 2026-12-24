import { useState } from "react";
import { useLang } from "../i18n";
import { useMatches } from "../useServer";
import MatchRow from "./MatchRow";
import TeamBadge from "./TeamBadge";

export default function Matches() {
  const { t } = useLang();
  const [chosen, setTeam] = useState("");
  const { coming, played: results, sample } = useMatches();
  // shortcut: one chip per team, use a dropdown when there are more than about twenty
  const teams = [...new Set([...coming, ...results].flatMap((match) => [match.home, match.away]))].sort();
  const team = teams.includes(chosen) ? chosen : ""; // the sample teams go away when real ones arrive
  const played = (match) => !team || match.home === team || match.away === team;

  const list = (title, matches) => (
    <section className="mt-9">
      <h2 className="mb-3 text-3xl">{title}</h2>
      {matches.length ? (
        <ul className="border-b border-line">
          {matches.map((match) => (
            <MatchRow key={match.id} match={match} />
          ))}
        </ul>
      ) : (
        <p className="border-y border-line py-6 text-soft">{team ? t("Nothing for {team} here.", { team }) : t("Nothing here yet.")}</p>
      )}
    </section>
  );

  return (
    <div className="wrap max-w-4xl py-10">
      <h1 className="title">{t("Matches")}</h1>
      {sample && <p className="mt-2 text-soft">{t("Sample matches, until organisers add real ones.")}</p>}
      <div role="group" aria-label={t("Team")} className="chips mt-6">
        <button type="button" aria-pressed={!team} onClick={() => setTeam("")} className={`chip ${team ? "border-line hover:border-ink" : "border-ink bg-amber"}`}>
          {t("All teams")}
        </button>
        {teams.map((name) => (
          <button key={name} type="button" aria-pressed={team === name} onClick={() => setTeam(name)} className={`chip ${team === name ? "border-ink bg-amber" : "border-line hover:border-ink"}`}>
            <TeamBadge team={name} className="-ml-1 h-7" />
            {name}
          </button>
        ))}
      </div>
      {list(t("Coming up"), coming.filter(played))}
      {list(t("Results"), results.filter(played))}
    </div>
  );
}
