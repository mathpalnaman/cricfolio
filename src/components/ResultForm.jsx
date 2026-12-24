import { useEffect, useRef, useState } from "react";
import { getMatch } from "../api";
import { useLang } from "../i18n";
import Choice from "./Choice";
import FormErrors from "./FormErrors";

const NUMBER = "\\d{1,4}";
const OVERS = "\\d{1,3}(\\.[0-5])?"; // 3.4 is 3 overs and 4 balls
const batting = [["runs", "Runs"], ["balls", "Balls"], ["fours", "Fours"], ["sixes", "Sixes"]];
const bowling = [["overs", "Overs"], ["conceded", "Runs given"], ["wickets", "Wickets"]];
const total = [["runs", "Runs"], ["wickets", "Wickets out"], ["overs", "Overs played"]];

let nextRow = 0;
const player = (values = { side: "home", player_name: "" }) => ({ row: nextRow++, ...values });

export default function ResultForm({ match, names, onSave, onClose }) {
  const { t } = useLang();
  const dialog = useRef(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState();
  const [sending, setSending] = useState(false);

  useEffect(() => dialog.current.showModal(), []);
  useEffect(() => {
    let mounted = true;
    getMatch(match.id).then(
      (m) =>
        mounted &&
        setForm({
          first: m.batted_first ?? "home",
          players: m.players_per_side ?? 11,
          home: { runs: m.home_runs ?? "", wickets: m.home_wickets ?? "", overs: m.home_overs ?? "" },
          away: { runs: m.away_runs ?? "", wickets: m.away_wickets ?? "", overs: m.away_overs ?? "" },
          figures: m.figures.map(player),
        }),
      (problem) => mounted && setError(t(problem.message)),
    );
    return () => {
      mounted = false;
    };
  }, [match.id]); // eslint-disable-line react-hooks/exhaustive-deps -- t changes with the language, which must not reload the form

  const sides = [
    ["home", match.home],
    ["away", match.away],
  ];
  const setInnings = (side, name, value) => setForm((f) => ({ ...f, [side]: { ...f[side], [name]: value } }));
  const setPlayer = (row, values) => setForm((f) => ({ ...f, figures: f.figures.map((p) => (p.row === row ? { ...p, ...values } : p)) }));

  const submit = async (e) => {
    e.preventDefault();
    const innings = (side) => ({ runs: Number(form[side].runs), wickets: Number(form[side].wickets), overs: String(form[side].overs) });
    setError();
    setSending(true);
    try {
      await onSave({
        batted_first: form.first,
        players_per_side: Number(form.players),
        home: innings("home"),
        away: innings("away"),
        figures: form.figures.map(({ side, player_name, overs, ...p }) => ({
          side,
          player_name,
          overs: String(overs || "0"),
          ...Object.fromEntries(["runs", "balls", "fours", "sixes", "conceded", "wickets"].map((name) => [name, Number(p[name] || 0)])),
        })),
      });
    } catch (problem) {
      const side = problem.message.match(/^The (home|away) players' figures/)?.[1]; // the backend does not say the team's name
      setError(side ? t("The players of {team} have more than the team total.", { team: match[side] }) : t(problem.message));
      setSending(false);
    }
  };

  const box = (label, value, onChange, props) => (
    <label key={label} className="block text-sm font-semibold">
      {t(label)}
      <input inputMode="numeric" pattern={NUMBER} maxLength={5} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="input mt-1 text-base font-normal" {...props} />
    </label>
  );
  const overs = (name) => (name === "overs" ? { pattern: OVERS, inputMode: "decimal", placeholder: "3.4" } : {});

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={t("Result")} className="m-auto w-[min(46rem,100vw)] max-w-none rounded-lg p-4 text-left text-ink backdrop:bg-black/60 sm:p-7">
      <h2 className="break-words text-3xl">
        {match.home} – {match.away}
      </h2>
      {!form && !error && (
        <p role="status" className="py-6">
          {t("Loading. This can take half a minute.")}
        </p>
      )}
      <form onSubmit={submit} className="mt-5 space-y-6">
        {form && (
          <>
            <Choice label={t("Who batted first?")} name="first" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} options={sides.map(([value, label]) => ({ value, label }))} />
            {sides.map(([side, name]) => (
              <fieldset key={side}>
                <legend className="font-display text-2xl font-bold">{name}</legend>
                <div className="mt-1 grid grid-cols-3 gap-3">{total.map(([field, label]) => box(label, form[side][field], (value) => setInnings(side, field, value), { required: true, ...overs(field) }))}</div>
              </fieldset>
            ))}
            <div className="max-w-[12rem]">{box("Players in each team", form.players, (players) => setForm({ ...form, players }), { required: true })}</div>

            <div>
              <h3 className="text-2xl">{t("Players (optional)")}</h3>
              <p className="text-soft">{t("Add their numbers and they go into the rankings. Their names will be public.")}</p>
              <datalist id="player-names">
                {[...new Set(names)].map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {form.figures.map((p) => (
                <fieldset key={p.row} className="mt-4 rounded border-2 border-line p-3">
                  <legend className="sr-only">{p.player_name || t("Player name")}</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {box("Player name", p.player_name, (player_name) => setPlayer(p.row, { player_name }), { required: true, inputMode: "text", pattern: undefined, maxLength: 60, list: "player-names" })}
                    <label className="block text-sm font-semibold">
                      {t("Team")}
                      <select value={p.side} onChange={(e) => setPlayer(p.row, { side: e.target.value })} className="input mt-1 text-base font-normal">
                        {sides.map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <p className="mt-3 font-semibold">{t("Batting")}</p>
                  <div className="grid grid-cols-4 gap-2">{batting.map(([field, label]) => box(label, p[field], (value) => setPlayer(p.row, { [field]: value })))}</div>
                  <p className="mt-3 font-semibold">{t("Bowling")}</p>
                  <div className="grid grid-cols-3 gap-2">{bowling.map(([field, label]) => box(label, p[field], (value) => setPlayer(p.row, { [field]: value }), overs(field)))}</div>
                  <button type="button" onClick={() => setForm({ ...form, figures: form.figures.filter((other) => other !== p) })} className="link mt-1 min-h-[44px]">
                    {t("Remove")}
                  </button>
                </fieldset>
              ))}
              {form.figures.length < 40 && (
                <button type="button" onClick={() => setForm({ ...form, figures: [...form.figures, player()] })} className="btn btn-line mt-4">
                  {t("Add a player")}
                </button>
              )}
            </div>
          </>
        )}
        <FormErrors errors={{ submit: error }} />
        <div className="flex gap-3">
          <button type="button" onClick={() => dialog.current.close()} className="btn btn-line">
            {t("Close")}
          </button>
          {form && (
            <button type="submit" disabled={sending} className="btn btn-red flex-1">
              {sending ? t("Saving") : t("Save result")}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
