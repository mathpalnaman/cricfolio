import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useTournaments from "../useTournaments";
import { useLang } from "../i18n";
import BallImage from "./BallImage";
import TournamentCard from "./TournamentCard";
import ServerNote from "./ServerNote";
import Umpire from "./Umpire";

const balls = [
  { value: "", label: "Any ball" },
  { value: "Tennis", label: "Tennis ball" },
  { value: "Leather", label: "Leather ball" },
];

export default function Tournaments() {
  const { t } = useLang();
  const { tournaments, status } = useTournaments();
  // Filters are copied to the address, so a search can be shared or reloaded.
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [ball, setBall] = useState(params.get("ball") || "");

  const filter = (nextQ, nextBall) => {
    setQ(nextQ);
    setBall(nextBall);
    setParams({ ...(nextQ && { q: nextQ }), ...(nextBall && { ball: nextBall }) }, { replace: true });
  };

  const words = q.trim().toLowerCase();
  const found = tournaments.filter((item) => (!ball || item.ball === ball) && [item.name, item.city, item.state, item.venue].some((text) => text.toLowerCase().includes(words)));
  const cities = [...new Set(tournaments.map((item) => item.city))].sort().slice(0, 8);
  const chip = (on) => `chip ${on ? "border-ink bg-amber" : "border-line hover:border-ink"}`;

  return (
    <div className="wrap py-10">
      <h1 className="title">{t("Find a tournament")}</h1>
      <input type="search" value={q} onChange={(e) => filter(e.target.value, ball)} placeholder={t("Type a city, state or name")} aria-label={t("Type a city, state or name")} className="input mt-5 !min-h-[56px] text-lg" />
      <div role="group" aria-label={t("City")} className="chips mt-3">
        {cities.map((city) => (
          <button key={city} type="button" aria-pressed={words === city.toLowerCase()} onClick={() => filter(words === city.toLowerCase() ? "" : city, ball)} className={chip(words === city.toLowerCase())}>
            {city}
          </button>
        ))}
      </div>
      <div role="group" aria-label={t("Ball")} className="chips mb-5 mt-2.5">
        {balls.map(({ value, label }) => (
          <button key={value} type="button" aria-pressed={ball === value} onClick={() => filter(q, value)} className={chip(ball === value)}>
            {value && <BallImage ball={value} className="-ml-1 w-7" />}
            {t(label)}
          </button>
        ))}
      </div>
      <ServerNote status={status} />
      <h2 className="sr-only">{t("Tournaments")}</h2>

      {found.length ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {found.map((item) => (
            <TournamentCard key={item.id} tournament={item} />
          ))}
        </div>
      ) : (
        <div className="on-dark mt-5 flex flex-col items-center gap-x-10 rounded-lg bg-board px-6 pt-6 text-white sm:flex-row sm:justify-center">
          <div className="text-center sm:pb-6 sm:text-left">
            <p className="font-display text-4xl font-bold">{tournaments.length ? t("Wide! Nothing found") : t("No tournaments yet")}</p>
            <p className="mb-5 mt-1 text-lg">{tournaments.length ? t("Try a nearby city, or any ball.") : t("Be the first to host one.")}</p>
            {tournaments.length ? (
              <button type="button" className="btn btn-main" onClick={() => filter("", "")}>
                {t("Show all")}
              </button>
            ) : (
              <Link to="/host" className="btn btn-main">
                {t("Host a tournament")}
              </Link>
            )}
          </div>
          <Umpire signal="wide" className="h-48" />
        </div>
      )}
    </div>
  );
}
