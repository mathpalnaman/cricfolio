import { useLang } from "../i18n";

/** Says where the tournaments on screen came from. */
export default function ServerNote({ status }) {
  const { t } = useLang();
  if (status === "live") return null;
  return (
    <p role="status" className="flex items-center gap-3 rounded bg-paper px-4 py-3 text-soft">
      {status === "loading" && <img src="/images/leather-ball.webp" alt="" width="320" height="321" className="w-7 animate-spin" />}
      {status === "loading" ? t("Looking for real tournaments. Until then, these are samples.") : t("These are samples. We could not reach our server right now.")}
    </p>
  );
}
