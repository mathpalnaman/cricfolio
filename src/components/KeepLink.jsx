import { useState } from "react";
import { Link } from "react-router-dom";
import { Copy, MessageCircle } from "lucide-react";
import { useLang } from "../i18n";
import { whatsappLink } from "../share";

/** Everything after # stays in the browser, so the key is never in a server's log. */
const manageLink = (id, key) => `${window.location.href.split("#")[0]}#/tournaments/${id}/manage?key=${encodeURIComponent(key)}`;

/** For the organiser: there are no accounts, so this link is the only way back in. */
export default function KeepLink({ id, manageKey, name, here }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(null); // null, "yes" or "no"
  const link = manageLink(id, manageKey);
  const copy = () => navigator.clipboard.writeText(link).then(() => setCopied("yes"), () => setCopied("no"));
  return (
    <section className="space-y-3 rounded-lg border-2 border-ink p-4">
      <h2 className="text-2xl leading-none">{t("You are the organiser")}</h2>
      {!here && (
        <Link to={`/tournaments/${id}/manage`} state={{ key: manageKey }} className="btn btn-red w-full">
          {t("See entries, add matches")}
        </Link>
      )}
      <p className="text-soft">{t("Keep your private link. Without it nobody can manage this tournament, and we cannot send it again.")}</p>
      <div className="flex flex-wrap gap-2">
        <a href={whatsappLink(`${t("My private organiser link for {name}. Do not share it.", { name })}\n${link}`)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp flex-1 whitespace-nowrap">
          <MessageCircle size={20} aria-hidden="true" />
          {t("Send to myself")}
        </a>
        <button type="button" onClick={copy} className="btn btn-line flex-1 whitespace-nowrap">
          <Copy size={20} aria-hidden="true" />
          <span role="status">{copied === "yes" ? t("Copied") : t("Copy link")}</span>
        </button>
      </div>
      {copied === "no" && <p className="select-all break-all rounded bg-paper p-2 text-sm">{link}</p>}
    </section>
  );
}
