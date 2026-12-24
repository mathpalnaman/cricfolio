import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import { getMatches, organiser } from "../api";
import { toISO } from "../dates";
import { useLang } from "../i18n";
import { whatsappLink } from "../share";
import { saveKey, savedKey } from "../storage";
import { forgetAnswers } from "../useServer";
import useTournaments from "../useTournaments";
import Field from "./Field";
import FormErrors from "./FormErrors";
import KeepLink from "./KeepLink";
import MatchRow from "./MatchRow";
import NotFound from "./NotFound";
import ResultForm from "./ResultForm";

/** Asks once more before removing, without a pop-up. */
function Remove({ label, onRemove }) {
  const { t } = useLang();
  const [sure, setSure] = useState(false);
  return (
    <button type="button" onClick={() => (sure ? onRemove() : setSure(true))} onBlur={() => setSure(false)} aria-label={`${sure ? t("Yes, remove") : t("Remove")}: ${label}`} className="link min-h-[44px] px-1">
      {sure ? t("Yes, remove") : t("Remove")}
    </button>
  );
}

function AddMatch({ tournament, onAdd }) {
  const { t } = useLang();
  const today = toISO(new Date());
  const firstDay = tournament?.start > today ? tournament.start : today;
  const [error, setError] = useState();
  const [sending, setSending] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const { start_time, ...match } = Object.fromEntries(new FormData(form));
    setError();
    setSending(true);
    try {
      await onAdd({ ...match, start_time: start_time || null });
      form.reset();
    } catch (problem) {
      setError(t(problem.message));
    }
    setSending(false);
  };
  return (
    <form onSubmit={submit} className="mt-5 space-y-4 rounded-lg bg-paper p-4 sm:p-5">
      <h3 className="text-2xl">{t("Add a match")}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("First team")} id="home_team">
          <input required maxLength={60} />
        </Field>
        <Field label={t("Second team")} id="away_team">
          <input required maxLength={60} />
        </Field>
        <Field label={t("Day")} id="match_date">
          <input key={firstDay} type="date" required defaultValue={firstDay} />
        </Field>
        <Field label={t("Start time (optional)")} id="start_time">
          <input type="time" />
        </Field>
      </div>
      <Field label={t("Ground")} id="venue">
        <input key={tournament?.venue} required maxLength={120} defaultValue={tournament?.venue} />
      </Field>
      <FormErrors errors={{ submit: error }} />
      <button type="submit" disabled={sending} className="btn btn-main w-full sm:w-auto">
        {sending ? t("Saving") : t("Add match")}
      </button>
    </form>
  );
}

function Entry({ entry, tournament, onRemove }) {
  const { t } = useLang();
  const details = [t(entry.role), entry.team_name || t("Needs a team"), entry.jersey_number && `#${entry.jersey_number}`, entry.jersey_size].filter(Boolean).join(", ");
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line py-3">
      <span className="min-w-[12rem] flex-1">
        <span className="block break-words text-lg font-semibold">{entry.full_name}</span>
        <span className="block text-soft">{details}</span>
      </span>
      <a href={`tel:+91${entry.phone}`} className="link inline-flex min-h-[44px] items-center gap-1.5">
        <Phone size={18} aria-hidden="true" />
        {entry.phone}
      </a>
      <a href={whatsappLink(t("Hello {name}, about {tournament}:", { name: entry.full_name, tournament }), entry.phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp: ${entry.full_name}`} className="grid h-11 w-11 place-items-center rounded bg-[#0b7a3e] text-white hover:bg-[#075c2e]">
        <MessageCircle size={20} aria-hidden="true" />
      </a>
      <Remove label={entry.full_name} onRemove={onRemove} />
    </li>
  );
}

export default function Manage() {
  const { t } = useLang();
  const { id } = useParams();
  const { state, pathname } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fromLink = params.get("key");
  const key = fromLink || state?.key || savedKey(id);
  const { tournaments } = useTournaments();
  const tournament = tournaments.find((item) => item.id === id);

  const [data, setData] = useState(null); // { entries, matches }
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // id of a match

  // Take the key out of the address, so that sharing this page does not share the key.
  useEffect(() => {
    if (!fromLink) return;
    saveKey(id, fromLink);
    navigate(pathname, { replace: true, state: { key: fromLink } });
  }, [fromLink, id, navigate, pathname]);

  const load = useCallback(async () => {
    const [entries, matches] = await Promise.all([organiser(id, key).entries(), getMatches(id)]);
    setData({ entries, matches });
    setError(null);
  }, [id, key]);
  useEffect(() => {
    if (key) load().catch(setError);
  }, [key, load]);

  if (!key) return <NotFound title="This page is for the organiser" text="Open it with the private link you got when you made the tournament." />;

  const api = organiser(id, key);
  const change = async (work) => {
    await work;
    forgetAnswers();
    await load();
  };
  const remove = (work) => change(work).catch(setError);

  return (
    <div className="wrap max-w-4xl py-10">
      <Link to={`/tournaments/${id}`} className="inline-flex items-center gap-1.5 py-2 font-semibold underline-offset-4 hover:underline">
        <ArrowLeft size={20} aria-hidden="true" />
        {t("See the public page")}
      </Link>
      <h1 className="title mt-2 break-words">{tournament?.name ?? t("Your tournament")}</h1>
      <div className="mt-6 max-w-xl">
        <KeepLink id={id} manageKey={key} name={tournament?.name ?? ""} here />
      </div>

      {error && (
        <div className="mt-6 space-y-3">
          <FormErrors errors={{ submit: t(error.message) }} />
          <button type="button" onClick={() => load().catch(setError)} className="btn btn-line">
            {t("Try again")}
          </button>
        </div>
      )}
      {!data && !error && (
        <p role="status" className="mt-8 flex items-center gap-3 text-lg">
          <img src="/images/leather-ball.webp" alt="" width="320" height="321" className="w-8 animate-spin" />
          {t("Loading. This can take half a minute.")}
        </p>
      )}

      {data && (
        <>
          <section className="mt-10">
            <h2 className="mb-3 text-3xl">{t("Entries")} ({data.entries.length})</h2>
            {data.entries.length ? (
              <ul className="border-b border-line">
                {data.entries.map((entry) => (
                  <Entry key={entry.id} entry={entry} tournament={tournament?.name ?? ""} onRemove={() => remove(api.removeEntry(entry.id))} />
                ))}
              </ul>
            ) : (
              <p className="border-y border-line py-6 text-soft">{t("Nobody has entered yet. Share the public page with players.")}</p>
            )}
          </section>

          <section className="mt-12">
            <h2 className="mb-3 text-3xl">{t("Matches")}</h2>
            {data.matches.length > 0 && (
              <ul className="border-b border-line">
                {data.matches.map((match) => (
                  <MatchRow key={match.id} match={match}>
                    <span className="flex flex-wrap gap-x-4 md:justify-end">
                      <button type="button" onClick={() => setEditing(match.id)} className="link min-h-[44px] px-1">
                        {match.homeScore ? t("Change result") : t("Add result")}
                      </button>
                      <Remove label={`${match.home}, ${match.away}`} onRemove={() => remove(api.removeMatch(match.id))} />
                    </span>
                    {editing === match.id && (
                      <ResultForm
                        match={match}
                        onClose={() => setEditing(null)}
                        names={data.entries.map((entry) => entry.full_name)}
                        onSave={async (result) => {
                          await change(api.saveResult(match.id, result));
                          setEditing(null);
                        }}
                      />
                    )}
                  </MatchRow>
                ))}
              </ul>
            )}
            <AddMatch tournament={tournament} onAdd={(match) => change(api.addMatch(match))} />
          </section>
        </>
      )}
    </div>
  );
}
