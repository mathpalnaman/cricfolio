import { useState } from "react";
import { fixtures, results, teams } from "../data/mockData";
import { useLang } from "../i18n";
import MatchRow from "./MatchRow";
import TeamBadge from "./TeamBadge";

export default function Matches() {
  const { t } = useLang();
  const [team, setTeam] = useState("");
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
        <p className="border-y border-line py-6 text-soft">{t("Nothing for {team} here.", { team: teams[team].name })}</p>
      )}
    </section>
  );

  return (
    <div className="wrap max-w-4xl py-10">
      <h1 className="title">{t("Matches")}</h1>
      <p className="mt-2 text-soft">{t("Sample matches, until real ones are connected.")}</p>
      <div role="group" aria-label={t("Team")} className="chips mt-6">
        <button type="button" aria-pressed={!team} onClick={() => setTeam("")} className={`chip ${team ? "border-line hover:border-ink" : "border-ink bg-amber"}`}>
          {t("All teams")}
        </button>
        {Object.entries(teams).map(([key, { name }]) => (
          <button key={key} type="button" aria-pressed={team === key} onClick={() => setTeam(key)} className={`chip ${team === key ? "border-ink bg-amber" : "border-line hover:border-ink"}`}>
            <TeamBadge team={key} className="-ml-1 h-7" />
            {name}
          </button>
        ))}
      </div>
      {list(t("Coming up"), fixtures.filter(played))}
      {list(t("Results"), results.filter(played))}
    </div>
  );
}
