import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { dateRange, startsIn } from "../dates";
import { useLang } from "../i18n";
import BallImage from "./BallImage";

/** Laid out like the posters people share before a local tournament. */
export default function TournamentCard({ tournament: t }) {
  const { t: say } = useLang();
  const leather = t.ball === "Leather";
  return (
    <article className={`poster group relative flex min-h-[17.5rem] flex-col overflow-hidden rounded-lg p-5 ${leather ? "on-dark bg-leather text-white" : "bg-amber text-ink"}`}>
      <BallImage ball={t.ball} data-ball={t.id} className={`poster-ball absolute -bottom-10 -right-10 w-44 ${leather ? "swings" : "bounces"}`} />
      <p className="text-lg font-semibold">
        {dateRange(t.start, t.end)}
        <span className="font-normal">{startsIn(t.start) && `, ${startsIn(t.start)}`}</span>
      </p>
      <h3 className="mt-1.5 text-[2.1rem] font-extrabold uppercase leading-[0.95]">
        <Link to={`/tournaments/${t.id}`} className="after:absolute after:inset-0">
          {t.name}
        </Link>
      </h3>
      <p className="mt-3 flex items-center gap-1.5 text-lg font-medium">
        <MapPin size={20} aria-hidden="true" />
        {t.city}
      </p>
      <p className="mt-auto max-w-[9rem] pt-6 font-medium">
        {say(t.ball === "Leather" ? "Leather ball" : "Tennis ball")}, {t.format}
        <br />
        {say(t.category === "Open" ? "Open to everyone" : t.category)}
      </p>
    </article>
  );
}
