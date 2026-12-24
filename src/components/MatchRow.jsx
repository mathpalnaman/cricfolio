import { teams } from "../data/mockData";
import { dayName, dayNumber, monthName } from "../dates";
import { useLang } from "../i18n";
import TeamBadge from "./TeamBadge";

function Side({ team, score, overs, won }) {
  return (
    <div className="flex items-center gap-3">
      <TeamBadge team={team} className="h-10" />
      <span className={`font-display text-[1.7rem] leading-none ${won === false ? "font-semibold text-soft" : "font-bold"}`}>{teams[team].name}</span>
      {score && (
        <span className="ml-auto whitespace-nowrap">
          <b className={`font-display text-[1.7rem] leading-none ${won ? "" : "font-semibold text-soft"}`}>{score}</b>
          <span className="ml-1.5 text-sm text-soft">({overs})</span>
        </span>
      )}
    </div>
  );
}

export default function MatchRow({ match }) {
  const { t } = useLang();
  const { home, away, winner } = match;
  return (
    <li className="grid grid-cols-[4rem_1fr] gap-x-4 gap-y-3 border-t border-line py-5 sm:gap-x-8 md:grid-cols-[4rem_minmax(0,24rem)_1fr]">
      <div className="text-center">
        <p className="text-sm font-semibold text-soft">{dayName(match.date)}</p>
        <p className="font-display text-4xl font-extrabold leading-none">{dayNumber(match.date)}</p>
        <p className="text-sm font-semibold text-soft">{monthName(match.date)}</p>
      </div>
      <div className="space-y-2">
        <Side team={home} score={match.homeScore} overs={match.homeOvers} won={winner && winner === home} />
        <Side team={away} score={match.awayScore} overs={match.awayOvers} won={winner && winner === away} />
      </div>
      <div className="col-start-2 md:col-start-3 md:self-center md:text-right">
        <p className="text-lg font-semibold">
          {winner ? t(match.by === "runs" ? "{team} won by {n} runs" : "{team} won by {n} wickets", { team: teams[winner].name, n: match.margin }) : match.time}
        </p>
        <p className="text-soft">{match.venue}</p>
      </div>
    </li>
  );
}
