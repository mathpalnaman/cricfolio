import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { createTournament } from "../api";
import { saveKey, saveTournament } from "../storage";
import { addLiveTournament } from "../useTournaments";
import { formats } from "../data/mockData";
import states from "../data/states";
import { toISO, weekend } from "../dates";
import { useLang } from "../i18n";
import BallImage from "./BallImage";
import Choice from "./Choice";
import Field from "./Field";
import FormErrors from "./FormErrors";

const MAX_BANNER = 5 * 1024 * 1024;
const today = () => toISO(new Date());

// These names are the ones the backend expects, apart from whatsapp (see api.js).
const empty = {
  tournamentName: "",
  organizerName: "",
  whatsapp: "",
  stadiumPark: "",
  city: "",
  state: "",
  startDate: "",
  endDate: "",
  category: "Open",
  ballType: "Tennis",
  matchStyle: "T10",
  guidelines: "",
};

const required = (name, message) => [name, (form) => !form[name].trim() && message];

// One entry per step. Each check returns a message, or something falsy when the answer is fine.
const steps = [
  {
    title: "Name and contact",
    checks: [
      required("tournamentName", "Give it a name"),
      required("organizerName", "Who is organising it?"),
      ["whatsapp", (form) => !/^[6-9]\d{9}$/.test(form.whatsapp) && "Enter a 10 digit mobile number"],
    ],
  },
  { title: "Where", checks: [required("stadiumPark", "Which ground?"), required("city", "Enter the city"), required("state", "Pick the state")] },
  {
    title: "When",
    checks: [
      ["startDate", (form) => (!form.startDate ? "Pick the first day" : form.startDate < today() && "This day has passed")],
      ["endDate", (form) => (!form.endDate ? "Pick the last day" : form.endDate < form.startDate && "This is before the first day")],
    ],
  },
  { title: "The match", checks: [] },
];

const weekends = [
  { label: "This weekend", weeks: 0 },
  { label: "Next weekend", weeks: 1 },
  { label: "In two weeks", weeks: 2 },
];

export default function TournamentForm() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(empty);
  const [banner, setBanner] = useState(null); // { file, url }
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const heading = useRef(null);
  const moved = useRef(false);

  useEffect(() => () => banner && URL.revokeObjectURL(banner.url), [banner]);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  const update = (values) => {
    setForm((f) => ({ ...f, ...values }));
    setErrors((errs) => ({ ...errs, submit: undefined, ...Object.fromEntries(Object.keys(values).map((name) => [name, undefined])) }));
  };
  const handleChange = (e) => update({ [e.target.name]: e.target.value });

  const handleBanner = (e) => {
    const file = e.target.files[0];
    let error;
    if (file && !file.type.startsWith("image/")) error = "Choose an image file";
    else if (file && file.size > MAX_BANNER) error = "Choose an image under 5 MB";
    setErrors((errs) => ({ ...errs, banner: error }));
    setBanner(file && !error ? { file, url: URL.createObjectURL(file) } : null);
  };

  const goTo = (next) => {
    moved.current = true;
    setErrors({});
    setStep(next);
  };

  const send = async () => {
    setSending(true);
    setErrors({});
    let id;
    let key;
    try {
      const created = await createTournament(form, banner?.file);
      addLiveTournament(created.tournament);
      id = created.tournament.id;
      key = created.key;
      saveKey(id, key);
    } catch (error) {
      if (!error.offline) {
        setErrors({ submit: t(error.message) });
        return setSending(false);
      }
      const clean = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]));
      id = `mine-${Date.now()}`;
      const saved = saveTournament({
        id,
        name: clean.tournamentName,
        organizer: clean.organizerName,
        whatsapp: clean.whatsapp,
        venue: clean.stadiumPark,
        city: clean.city,
        state: clean.state,
        start: clean.startDate,
        end: clean.endDate,
        category: clean.category,
        ball: clean.ballType,
        format: clean.matchStyle,
        guidelines: clean.guidelines,
      });
      if (!saved) {
        setErrors({ submit: t("Our server is down and nothing was saved. Please try again later.") });
        return setSending(false);
      }
    }
    navigate(`/tournaments/${id}`, { state: { hosted: true, key } });
  };

  const submit = (e) => {
    e.preventDefault();
    const found = Object.fromEntries(steps[step].checks.map(([name, check]) => [name, check(form) || undefined]));
    setErrors(found);
    const first = Object.keys(found).find((name) => found[name]);
    if (first) return document.getElementById(first).focus();
    if (step < steps.length - 1) goTo(step + 1);
    else send();
  };

  const text = (name, label, props, hint) => (
    <Field label={t(label)} id={name} error={errors[name] && t(errors[name])} hint={hint && t(hint)}>
      <input value={form[name]} onChange={handleChange} maxLength={80} {...props} />
    </Field>
  );

  return (
    <div className="wrap max-w-2xl py-10">
      <h1 className="title">{t("Host a tournament")}</h1>

      {/* The ball rolls along the seam from step to step. */}
      <ol className="relative mb-8 mt-6 grid grid-cols-4" aria-label={t("Steps")}>
        <li aria-hidden="true" className="seam absolute inset-x-[12.5%] top-[17px] opacity-40" />
        {steps.map(({ title }, i) => (
          <li key={title} aria-current={i === step ? "step" : undefined} className="relative flex flex-col items-center gap-1.5 text-center">
            <span className={`relative grid h-12 w-12 place-items-center rounded-full border-2 bg-white text-lg font-bold ${i < step ? "border-board !bg-board text-white" : "border-line text-soft"}`}>
              {i + 1}
              {i === step && (
                <motion.img
                  layoutId="step-ball"
                  src="/images/leather-ball.webp"
                  alt=""
                  width="320"
                  height="321"
                  animate={{ rotate: step * 360 }}
                  initial={false}
                  transition={{ duration: 0.6, ease: [0.2, 0.7, 0.3, 1] }}
                  className="absolute -inset-0.5 h-[calc(100%+4px)] w-[calc(100%+4px)] max-w-none"
                />
              )}
            </span>
            <span className={`text-sm leading-tight ${i === step ? "font-bold" : "text-soft"}`}>{t(title)}</span>
          </li>
        ))}
      </ol>

      <form onSubmit={submit} noValidate>
        <h2 ref={heading} tabIndex={-1} className="mb-5 text-4xl outline-none">
          {t(steps[step].title)}
        </h2>
        <div key={step} className={`space-y-5 ${moved.current ? "step-in" : ""}`}>
          {step === 0 && (
            <>
              {text("tournamentName", "Tournament name")}
              {text("organizerName", "Your name or club")}
              {text("whatsapp", "WhatsApp number", { type: "tel", inputMode: "numeric", autoComplete: "tel-national", maxLength: 10 }, "Players send entries here, so everyone can see this number.")}
            </>
          )}
          {step === 1 && (
            <>
              {text("stadiumPark", "Ground")}
              {text("city", "City or town")}
              <Field label={t("State")} id="state" error={errors.state && t(errors.state)}>
                <select value={form.state} onChange={handleChange}>
                  <option value="">{t("Pick the state")}</option>
                  {states.map((state) => (
                    <option key={state} value={state}>
                      {t(state)}
                    </option>
                  ))}
                </select>
              </Field>
            </>
          )}
          {step === 2 && (
            <>
              <div className="flex flex-wrap gap-2">
                {weekends.map(({ label, weeks }) => {
                  const dates = { startDate: weekend(weeks), endDate: weekend(weeks, "sun") };
                  const on = form.startDate === dates.startDate && form.endDate === dates.endDate;
                  return (
                    <button key={label} type="button" aria-pressed={on} onClick={() => update(dates)} className={`chip ${on ? "border-ink bg-amber" : "border-line hover:border-ink"}`}>
                      {t(label)}
                    </button>
                  );
                })}
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {text("startDate", "First day", { type: "date", min: today() })}
                {text("endDate", "Last day", { type: "date", min: form.startDate || today() })}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <Choice
                label={t("Ball")}
                name="ballType"
                value={form.ballType}
                onChange={handleChange}
                options={["Tennis", "Leather"].map((ball) => ({ value: ball, label: t(`${ball} ball`), icon: <BallImage ball={ball} className="w-10" /> }))}
              />
              <Choice
                label={t("Match")}
                name="matchStyle"
                value={form.matchStyle}
                onChange={handleChange}
                options={Object.entries(formats).map(([value, long]) => {
                  const [label, hint] = t(long).split(", ");
                  return { value, label, hint };
                })}
              />
              <Choice label={t("Who can play")} name="category" value={form.category} onChange={handleChange} options={["Open", "Under 19", "Corporate", "Regional"].map((value) => ({ value, label: t(value === "Open" ? "Open to everyone" : value) }))} />
              <details className="rounded border-2 border-line px-4">
                <summary className="cursor-pointer py-3.5 font-semibold">{t("Add rules and a photo (optional)")}</summary>
                <div className="space-y-5 pb-5 pt-1">
                  <Field label={t("Rules for players")} id="guidelines">
                    <textarea value={form.guidelines} onChange={handleChange} rows={4} maxLength={1000} placeholder={t("Entry fee, players per team, reporting time")} className="py-3" />
                  </Field>
                  <Field label={t("Photo")} id="banner" error={errors.banner && t(errors.banner)} hint={t("A photo of the ground works well. Under 5 MB.")}>
                    <input type="file" accept="image/*" onChange={handleBanner} className="py-2.5" />
                  </Field>
                  {banner && <img src={banner.url} alt={t("Your photo")} className="max-h-64 w-full rounded object-cover" />}
                </div>
              </details>
            </>
          )}
          <FormErrors errors={errors} />
          <div className="flex gap-3 pt-2">
            {step > 0 && (
              <button type="button" className="btn btn-line !min-h-[60px]" onClick={() => goTo(step - 1)} disabled={sending}>
                {t("Back")}
              </button>
            )}
            <button type="submit" className="btn btn-red !min-h-[60px] flex-1 text-xl" disabled={sending}>
              {sending && <img src="/images/leather-ball.webp" alt="" width="320" height="321" className="w-7 animate-spin" />}
              {step < steps.length - 1 ? t("Next") : sending ? t("Publishing") : t("Publish tournament")}
            </button>
          </div>
          {sending && (
            <p role="status" className="text-soft">
              {t("This can take half a minute. Please keep this page open.")}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
