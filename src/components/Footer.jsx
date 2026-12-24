import { Link } from "react-router-dom";
import { useLang } from "../i18n";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="on-dark bg-ink text-white">
      <div className="wrap flex flex-col gap-5 py-9 sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="block font-display text-3xl font-extrabold uppercase">CricFolio</span>
          {t("A college project by a team of four.")}
        </p>
        <nav aria-label={t("Footer")} className="flex flex-wrap gap-x-7 gap-y-3 font-medium">
          <Link to="/about" className="py-1 hover:text-amber">{t("About")}</Link>
          <Link to="/contact" className="py-1 hover:text-amber">{t("Contact us")}</Link>
          <a href="https://github.com/mathpalnaman/cricfolio" className="py-1 hover:text-amber">{t("Code on GitHub")}</a>
        </nav>
      </div>
    </footer>
  );
}
