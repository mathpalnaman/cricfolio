import { Link } from "react-router-dom";
import { ChevronRight, MapPin } from "lucide-react";
import useTournaments from "../useTournaments";
import { smallTownStories } from "../data/mockData";
import { toISO } from "../dates";
import { useLang } from "../i18n";
import { useMatches, useRankings } from "../useServer";
import TournamentCard from "./TournamentCard";
import MatchRow from "./MatchRow";
import OverGame from "./OverGame";
import Rankings from "./Rankings";
import ServerNote from "./ServerNote";

function SectionHead({ title, to, link }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 className="title">{title}</h2>
      <Link to={to} className="link py-1">
        {link}
      </Link>
    </div>
  );
}

export default function Landing() {
  const { t } = useLang();
  const { tournaments, status } = useTournaments();
  const matches = useMatches();
  const upNext = matches.coming.length ? matches.coming : matches.played;
  const runs = useRankings("runs");
  const open = tournaments.filter((item) => item.end >= toISO(new Date()));
  const cities = [...new Set(open.map((item) => item.city))].slice(0, 6);

  return (
    <>
      <section className="on-dark relative bg-ink text-white">
        <img src="/images/nets.webp" alt={t("A batter stretching forward in the nets on a red soil pitch")} width="1920" height="1080" className="absolute inset-0 h-full w-full object-cover object-[70%_50%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/10 md:bg-gradient-to-r md:from-black/85 md:via-black/45 md:to-transparent" />
        <div className="wrap relative flex min-h-[33rem] flex-col justify-end pb-16 pt-32 md:min-h-[38rem] md:justify-center md:py-20">
          <h1 className="max-w-xl text-6xl font-extrabold uppercase leading-[0.88] sm:text-7xl md:text-8xl">
            {t("Where will you")} <span className="text-amber">{t("play next?")}</span>
          </h1>
          <p className="mt-4 max-w-md text-xl">{t("Tap your city to see cricket tournaments near you.")}</p>
          <div className="mt-6 flex max-w-xl flex-wrap gap-2.5">
            {cities.map((city) => (
              <Link key={city} to={`/tournaments?q=${encodeURIComponent(city)}`} className="chip border-white bg-white text-ink hover:border-amber hover:bg-amber">
                <MapPin size={18} aria-hidden="true" />
                {city}
              </Link>
            ))}
            <Link to="/tournaments" className="chip border-white hover:bg-white hover:text-ink">
              {t("All cities")}
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="pointer-events-none relative z-10 h-10 overflow-x-clip" aria-hidden="true">
        <div className="seam roll-seam absolute inset-x-0 top-6" />
        <div className="roll-ball absolute top-0 w-16">
          <div className="drop-ball">
            <img src="/images/leather-ball.webp" alt="" width="320" height="321" />
          </div>
        </div>
      </div>

      <section className="wrap py-12">
        <SectionHead title={t("Open for entries")} to="/tournaments" link={t("See all tournaments")} />
        <ServerNote status={status} />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {open.slice(0, 3).map((item) => (
            <TournamentCard key={item.id} tournament={item} />
          ))}
        </div>
      </section>

      <section className="on-dark bg-board py-14 text-white">
        <div className="wrap grid items-center gap-8 lg:grid-cols-[20rem_1fr] lg:gap-14">
          <div>
            <h2 className="title">{t("One over. Can you win it?")}</h2>
            <p className="mt-3 text-lg text-white/90">{t("Six balls and a target. Hit at the right moment for a six, and too early or too late gets you bowled.")}</p>
          </div>
          <OverGame />
        </div>
      </section>

      <section className="grid md:grid-cols-2">
        <div className="relative min-h-[16rem] md:min-h-[26rem]">
          <img src="/images/pitch.webp" alt={t("A bat and a ball lying on a dusty pitch at sunset")} loading="lazy" width="1400" height="700" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="flex items-center bg-paper px-4 py-12 sm:px-12">
          <div className="max-w-md">
            <h2 className="title">{t("Got a ground? Host a tournament")}</h2>
            <p className="mb-6 mt-3 text-lg text-soft">{t("Free, and takes two minutes. Players send their entry to your WhatsApp.")}</p>
            <Link to="/host" className="btn btn-red">
              {t("Host a tournament")}
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-x-14 gap-y-12 py-14 lg:grid-cols-2">
        <div>
          <SectionHead title={matches.coming.length ? t("Coming up") : t("Results")} to="/matches" link={t("All matches")} />
          {matches.sample && <p className="mb-4 text-soft">{t("Sample matches, until organisers add real ones.")}</p>}
          <ul className="border-b border-line [&>li]:md:grid-cols-[4rem_1fr] [&>li>div:last-child]:md:col-start-2 [&>li>div:last-child]:md:text-left">
            {upNext.slice(0, 2).map((match) => (
              <MatchRow key={match.id} match={match} />
            ))}
          </ul>
        </div>
        <div>
          <SectionHead title={t("Most runs")} to="/leaderboard" link={t("All rankings")} />
          {runs.sample && <p className="mb-4 text-soft">{t("Made-up players and numbers for now, to show how it works.")}</p>}
          <div className="on-dark rounded-lg bg-board p-3 text-white">
            <Rankings players={runs.players.slice(0, 4)} />
          </div>
        </div>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="title wrap">{t("They started small too")}</h2>
        <ul className="wrap mt-7 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {smallTownStories.map((player) => (
            <li key={player.name}>
              <h3 className="text-3xl leading-none">{player.name}</h3>
              <p className="mt-1 font-semibold text-leather">{t(player.town)}</p>
              <p className="mt-2 text-soft">{t(player.story)}</p>
            </li>
          ))}
          <li className="flex flex-col items-start justify-center rounded-lg bg-amber p-6">
            <h3 className="text-3xl leading-none">{t("You?")}</h3>
            <Link to="/tournaments" className="mt-2 py-1 font-semibold underline underline-offset-4">
              {t("Find your first tournament")}
            </Link>
          </li>
        </ul>
      </section>
    </>
  );
}
