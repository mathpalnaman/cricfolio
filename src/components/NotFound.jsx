import { Link } from "react-router-dom";
import { useLang } from "../i18n";
import Stumps from "./Stumps";

export default function NotFound({ title = "Bowled! That page is not here.", text = "The link may be old or mistyped." }) {
  const { t } = useLang();
  return (
    <div className="wrap flex flex-col items-start gap-8 py-16 sm:flex-row sm:items-center">
      <svg viewBox="-60 -120 120 130" className="h-52" aria-hidden="true">
        <Stumps hit />
        <path d="M-50 1H50" stroke="#d9b27c" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <div>
        <h1 className="title">{t(title)}</h1>
        <p className="mb-6 mt-3 text-lg text-soft">{t(text)}</p>
        <Link to="/tournaments" className="btn btn-main">
          {t("See all tournaments")}
        </Link>
      </div>
    </div>
  );
}
