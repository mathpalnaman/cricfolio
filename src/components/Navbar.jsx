import { Link, NavLink } from "react-router-dom";
import { Languages } from "lucide-react";
import { setLang, useLang } from "../i18n";
import { links } from "./nav";

export default function Navbar() {
  const { lang, t } = useLang();
  const other = lang === "hi" ? "en" : "hi";

  return (
    <header className="site-header sticky top-0 z-30 border-b border-line bg-white">
      <div className="wrap flex items-center gap-8">
        <Link to="/" className="py-2">
          <img src="/images/logo.webp" alt={t("CricFolio home")} width="376" height="231" className="h-14 w-auto" />
        </Link>
        <nav aria-label={t("Main")} className="hidden gap-7 md:flex">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `border-b-4 px-1 py-5 text-lg font-semibold transition-colors ${isActive ? "border-amber" : "border-transparent hover:border-line"}`}>
              {t(label)}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={() => setLang(other)} className="btn btn-line ml-auto !px-3.5" lang={other}>
          <Languages size={20} aria-hidden="true" />
          {other === "hi" ? "हिन्दी" : "English"}
        </button>
      </div>
    </header>
  );
}
