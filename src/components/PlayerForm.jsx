import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { enterTournament } from "../api";
import useTournaments from "../useTournaments";
import { sampleTournaments } from "../data/mockData";
import { useLang } from "../i18n";
import { whatsappLink } from "../share";
import { saveEntry } from "../storage";
import Choice from "./Choice";
import Field from "./Field";
import FormErrors from "./FormErrors";
import PlayerCard from "./PlayerCard";
import RoleIcon from "./RoleIcon";
import Umpire from "./Umpire";

const empty = { fullName: "", phoneNumber: "", role: "Batter", teamName: "", jerseyNumber: "", jerseySize: "M" };
const roles = ["Batter", "Bowler", "All-rounder", "Keeper"];

// The backend's answer for tournaments older than the entry list. WhatsApp still works for them.
const WHATSAPP_ONLY = "This organiser takes entries on WhatsApp only.";

function validate(form) {
  const errors = {};
  if (!form.fullName.trim()) errors.fullName = "Enter your name";
  if (!/^[6-9]\d{9}$/.test(form.phoneNumber)) errors.phoneNumber = "Enter a 10 digit mobile number";
  if (!/^\d{0,3}$/.test(form.jerseyNumber)) errors.jerseyNumber = "Use a number from 0 to 999";
  return errors;
}

export default function PlayerForm() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const id = params.get("tournament");
  const { tournaments } = useTournaments();
  const tournament = tournaments.find((item) => item.id === id) || sampleTournaments.find((item) => item.id === id);

  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [photo, setPhoto] = useState(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false); // the server has it
  const [saved, setSaved] = useState(null); // null, "yes" or "no"

  const real = /^\d+$/.test(tournament?.id); // not a sample, and not only on this phone

  useEffect(() => () => photo && URL.revokeObjectURL(photo), [photo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: undefined, submit: undefined }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    const ok = file?.type.startsWith("image/");
    setErrors((errs) => ({ ...errs, photo: file && !ok ? "Choose an image file" : undefined }));
    setPhoto(ok ? URL.createObjectURL(file) : null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(empty).find((key) => found[key]);
    if (first) {
      const input = document.getElementById(first);
      input.closest("details")?.setAttribute("open", "");
      return input.focus();
    }
    if (real) {
      setSending(true);
      try {
        await enterTournament(tournament.id, form);
        setSent(true);
      } catch (error) {
        if (!error.offline && error.message !== WHATSAPP_ONLY) return setErrors({ submit: t(error.message) });
      } finally {
        setSending(false);
      }
    }
    const ok = saveEntry({ ...form, fullName: form.fullName.trim(), tournamentId: tournament?.id ?? null });
    setSaved(ok ? "yes" : "no");
    window.scrollTo(0, 0);
  };

  const card = <PlayerCard name={form.fullName} role={form.role} number={form.jerseyNumber} team={form.teamName} tournament={tournament?.name} photo={photo} canSave={Boolean(saved)} />;

  if (saved) {
    const message = [
      tournament ? t("Hello, I want to play in {name}.", { name: tournament.name }) : t("Hello, I am looking for a team."),
      `${t("Name")}: ${form.fullName.trim()}`,
      `${t("I am a")}: ${t(form.role)}`,
      `${t("Mobile")}: ${form.phoneNumber}`,
      form.teamName.trim() ? `${t("Team")}: ${form.teamName.trim()}` : t("I need a team."),
      `${t("Jersey size")}: ${form.jerseySize}`,
    ].join("\n");
    return (
      <div className="wrap grid items-center gap-10 py-8 md:grid-cols-[1fr_22rem]">
        <div>
          <div className="on-dark overflow-hidden rounded-lg bg-board text-white">
            <div className="flex items-end gap-4 px-5 pt-5">
              <Umpire signal="six" className="h-36" />
              <h1 className="title pb-6">{t("Good luck, {name}!", { name: form.fullName.trim().split(/\s+/)[0] })}</h1>
            </div>
          </div>
          <p className="mt-5 text-xl font-semibold">{sent ? t("The organiser has your entry. You can also say hello on WhatsApp.") : t("One last step: send your entry to the organiser.")}</p>
          <a href={whatsappLink(message, tournament?.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp mt-4 !min-h-[60px] w-full text-xl sm:w-auto">
            <MessageCircle size={24} aria-hidden="true" />
            {t("Send on WhatsApp")}
          </a>
          <p className="mt-3 text-soft">
            {tournament?.whatsapp ? t("The message is ready. Just press send.") : t("The message is ready. Pick the organiser or your team group.")} {saved === "no" && t("This browser could not save your entry.")}
          </p>
          <Link to="/tournaments" className="link mt-5 inline-block py-1">
            {t("Back to tournaments")}
          </Link>
        </div>
        {card}
      </div>
    );
  }

  const text = (name, label, props = {}, hint) => (
    <Field label={t(label)} id={name} error={errors[name] && t(errors[name])} hint={hint && t(hint)}>
      <input value={form[name]} onChange={handleChange} {...props} />
    </Field>
  );

  return (
    <div className="wrap grid gap-10 py-10 md:grid-cols-[1fr_22rem]">
      <form onSubmit={submit} noValidate className="space-y-6">
        <div>
          <h1 className="title">{t("I want to play")}</h1>
          <p className="mt-2 text-lg text-soft">
            {tournament ? (
              <strong className="text-ink">
                {tournament.name}, {tournament.city}
              </strong>
            ) : (
              <Link to="/tournaments" className="link">
                {t("Choose a tournament first, or just make your card.")}
              </Link>
            )}
          </p>
        </div>
        {text("fullName", "Your name", { autoComplete: "name", maxLength: 40 })}
        {text("phoneNumber", "Mobile number", { type: "tel", inputMode: "numeric", autoComplete: "tel-national", maxLength: 10 }, real && "Only the organiser can see it.")}
        <Choice label={t("I am a")} name="role" value={form.role} onChange={handleChange} options={roles.map((role) => ({ value: role, label: t(role), icon: <RoleIcon role={role} /> }))} />

        <details className="rounded border-2 border-line px-4">
          <summary className="cursor-pointer py-3.5 font-semibold">{t("Add photo, number and team (optional)")}</summary>
          <div className="space-y-5 pb-5 pt-1">
            <Field label={t("Photo")} id="photo" error={errors.photo && t(errors.photo)} hint={t("It stays on this phone.")}>
              <input type="file" accept="image/*" onChange={handlePhoto} className="py-2.5" />
            </Field>
            {text("jerseyNumber", "Jersey number", { inputMode: "numeric", maxLength: 3 })}
            {text("teamName", "Team", { maxLength: 30 }, "Leave empty if you need a team")}
            <Choice label={t("Jersey size")} name="jerseySize" value={form.jerseySize} onChange={handleChange} className="grid-cols-4" options={["S", "M", "L", "XL"].map((size) => ({ value: size, label: size }))} />
          </div>
        </details>
        <FormErrors errors={errors} />
        <button type="submit" disabled={sending} className="btn btn-main !min-h-[60px] w-full text-xl">
          {sending ? t("Sending, this can take half a minute") : t("Done")}
        </button>
      </form>
      <div>{card}</div>
    </div>
  );
}
