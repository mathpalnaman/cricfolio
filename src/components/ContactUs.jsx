import { useState } from "react";
import { sendMessage } from "../api";
import { useLang } from "../i18n";
import Field from "./Field";
import FormErrors from "./FormErrors";
import Umpire from "./Umpire";

const empty = { name: "", email: "", phone: "", message: "" };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter your name";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter an email, such as name@example.com";
  if (!/^[6-9]\d{9}$/.test(form.phone)) errors.phone = "Enter a 10 digit mobile number";
  if (!form.message.trim()) errors.message = "Write a short message";
  return errors;
}

export default function ContactUs() {
  const { t } = useLang();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle, sending, sent

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: undefined, submit: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(empty).find((key) => found[key]);
    if (first) return document.getElementById(first).focus();
    setStatus("sending");
    try {
      await sendMessage(form);
      setStatus("sent");
    } catch (error) {
      setErrors({ submit: error.offline ? t("Our server is down, so your message was not sent. Please try again later.") : t(error.message) });
      setStatus("idle");
    }
  };

  return (
    <div className="wrap grid gap-12 py-12 md:grid-cols-2">
      {status === "sent" ? (
        <div role="status">
          <Umpire signal="six" className="h-48" />
          <h1 className="title mt-4">{t("Got it, thank you")}</h1>
          <p className="mt-3 text-lg text-soft">{t("Your message has reached us.")}</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <h1 className="title">{t("Contact us")}</h1>
          <p className="mb-8 mt-3 text-lg text-soft">{t("A question, or something not working? Tell us.")}</p>
          <div className="space-y-5">
            <Field label={t("Name")} id="name" error={errors.name && t(errors.name)}>
              <input value={form.name} onChange={handleChange} autoComplete="name" />
            </Field>
            <Field label={t("Email")} id="email" error={errors.email && t(errors.email)}>
              <input type="email" value={form.email} onChange={handleChange} autoComplete="email" />
            </Field>
            <Field label={t("Mobile number")} id="phone" error={errors.phone && t(errors.phone)}>
              <input type="tel" value={form.phone} onChange={handleChange} autoComplete="tel-national" maxLength={10} />
            </Field>
            <Field label={t("Message")} id="message" error={errors.message && t(errors.message)}>
              <textarea value={form.message} onChange={handleChange} rows={5} maxLength={1000} className="py-3" />
            </Field>
          </div>
          <div className="mt-6">
            <FormErrors errors={errors} />
          </div>
          <button type="submit" className="btn btn-main mt-6 !min-h-[60px] w-full text-xl" disabled={status === "sending"}>
            {status === "sending" ? t("Sending, this can take half a minute") : t("Send message")}
          </button>
        </form>
      )}
      <img src="/images/bat-and-ball.webp" alt={t("A red ball resting on a bat in the grass")} width="612" height="408" className="hidden h-full max-h-[38rem] w-full rounded object-cover md:block" />
    </div>
  );
}
