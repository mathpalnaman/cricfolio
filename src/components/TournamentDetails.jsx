import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, MessageCircle } from "lucide-react";
import useTournaments from "../useTournaments";
import { formats, sampleTournaments } from "../data/mockData";
import { dateRange, longDate, startsIn, toISO } from "../dates";
import { useLang } from "../i18n";
import { whatsappLink } from "../share";
import { savedEntries, savedKey } from "../storage";
import { useMatches } from "../useServer";
import BallImage from "./BallImage";
import KeepLink from "./KeepLink";
import MatchRow from "./MatchRow";
import NotFound from "./NotFound";
import OverGame from "./OverGame";
import Umpire from "./Umpire";

export default function TournamentDetails() {
  const { t: say } = useLang();
  const { id } = useParams();
  const { state } = useLocation();
  const { tournaments, status } = useTournaments();
  // A sample someone is reading must not vanish when the real list arrives.
  const t = tournaments.find((item) => item.id === id) || sampleTournaments.find((item) => item.id === id);

  const matches = useMatches(id);

  if (!t && status === "loading") {
    return (
      <div className="on-dark min-h-full bg-board py-10 text-white">
        <div className="wrap max-w-3xl">
          <h1 className="title">{say("Getting your tournament")}</h1>
          <p role="status" className="mb-6 mt-2 text-lg">
            {say("This can take half a minute. Play an over while you wait.")}
          </p>
          <OverGame />
        </div>
      </div>
    );
  }
  if (!t) return <NotFound title="That tournament is not here" text={status === "offline" ? "We could not reach our server, so it may still exist." : "It may have been removed."} />;

  const leather = t.ball === "Leather";
  const over = t.end < toISO(new Date());
  const sample = t.id.startsWith("sample-");
  const onlyHere = t.id.startsWith("mine-");
  const place = t.city === t.state ? t.city : `${t.city}, ${say(t.state)}`;
  const entered = savedEntries().filter((entry) => entry.tournamentId === t.id);
  const key = state?.key || savedKey(t.id);
  const invite = `${t.name}\n${dateRange(t.start, t.end)}\n${t.venue}, ${t.city}\n${window.location.href}`;
  const facts = [
    ["Starts", longDate(t.start)],
    ["Ends", longDate(t.end)],
    ["Ground", t.venue],
    ["City", place],
    ["Ball", say(leather ? "Leather ball" : "Tennis ball")],
    ["Match", say(formats[t.format] ?? t.format)],
    ["Who can play", say(t.category === "Open" ? "Open to everyone" : t.category)],
    ["Organiser", t.organizer],
    ...(t.entries ? [["Entries", t.entries]] : []),
  ];

  return (
    <>
      {state?.hosted && (
        <div role="status" className="on-dark bg-board text-white">
          <div className="wrap flex items-end gap-5 pt-4">
            <Umpire signal="six" className="h-32" />
            <div className="pb-5">
              <p className="font-display text-4xl font-extrabold uppercase">{onlyHere ? say("Saved on this phone") : say("Six! Your tournament is live")}</p>
              <p className="text-lg">{onlyHere ? say("Our server is down, so other people cannot see it yet.") : say("Now share it, so players can find it.")}</p>
            </div>
          </div>
        </div>
      )}

      <div className={leather ? "on-dark bg-leather text-white" : "bg-amber"}>
        <div className="wrap grid items-center gap-6 py-8 sm:grid-cols-[1fr_auto] md:py-12">
          <div>
            <Link to="/tournaments" className="inline-flex items-center gap-1.5 py-2 font-semibold underline-offset-4 hover:underline">
              <ArrowLeft size={20} aria-hidden="true" />
              {say("All tournaments")}
            </Link>
            <h1 className="mt-2 max-w-3xl text-5xl font-extrabold uppercase leading-[0.92] sm:text-7xl">{t.name}</h1>
            <p className="mt-4 text-xl font-medium">
              {dateRange(t.start, t.end)}
              {startsIn(t.start) && `, ${startsIn(t.start)}`}
            </p>
          </div>
          <BallImage ball={t.ball} className="page-ball w-32 justify-self-end sm:w-56 md:w-72" />
        </div>
      </div>

      <div className="wrap grid gap-10 py-10 lg:grid-cols-[1fr_21rem]">
        <aside className="space-y-3 self-start lg:order-2">
          {key && <KeepLink id={t.id} manageKey={key} name={t.name} />}
          {over ? (
            <>
              <p className="font-display text-3xl font-bold">{say("This one is over")}</p>
              <Link to="/tournaments" className="btn btn-main w-full">
                {say("Find another")}
              </Link>
            </>
          ) : (
            <Link to={`/playerform?tournament=${encodeURIComponent(t.id)}`} className="btn btn-main !min-h-[60px] w-full text-xl">
              {say("I want to play")}
            </Link>
          )}
          {!onlyHere && (
            <a href={whatsappLink(invite)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp w-full">
              <MessageCircle size={21} aria-hidden="true" />
              {say("Share on WhatsApp")}
            </a>
          )}
          {!sample && (
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${t.venue}, ${t.city}, ${t.state}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-line w-full">
              <MapPin size={21} aria-hidden="true" />
              {say("Open in Maps")}
            </a>
          )}
          {entered.length > 0 && <p className="font-medium">{say("Entered on this phone: {names}", { names: entered.map((entry) => entry.fullName).join(", ") })}</p>}
        </aside>

        <div>
          {sample && <p className="mb-6 rounded bg-paper px-4 py-3 text-soft">{say("This is a sample tournament, here to show how the page works.")}</p>}
          {t.banner && <img src={t.banner} alt={say("Banner of {name}", { name: t.name })} className="mb-6 max-h-96 w-full rounded-lg object-cover" />}
          <dl className="border-b border-line text-lg">
            {facts.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[7.5rem_1fr] border-t border-line py-3 sm:grid-cols-[10rem_1fr]">
                <dt className="text-soft">{say(label)}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          {t.guidelines && (
            <>
              <h2 className="mb-2 mt-9 text-3xl">{say("Rules from the organiser")}</h2>
              <p className="max-w-prose whitespace-pre-line text-lg">{t.guidelines}</p>
            </>
          )}
          {!matches.sample && (
            <>
              <h2 className="mb-3 mt-9 text-3xl">{say("Matches")}</h2>
              <ul className="border-b border-line [&>li]:md:grid-cols-[4rem_1fr] [&>li>div:last-child]:md:col-start-2 [&>li>div:last-child]:md:text-left">
                {[...matches.coming, ...matches.played].map((match) => (
                  <MatchRow key={match.id} match={match} />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
