import { NavLink } from "react-router-dom";
import { House } from "lucide-react";
import { useLang } from "../i18n";
import { links } from "./nav";

/** Phones only: the main pages, within reach of a thumb. */
export default function TabBar() {
  const { t } = useLang();
  return (
    <nav aria-label={t("Main")} className="site-tabs sticky bottom-0 z-30 grid grid-cols-5 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {[{ to: "/", label: "Home", Icon: House }, ...links].map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-0.5 border-t-4 pb-1.5 pt-1.5 text-[0.78rem] font-semibold ${isActive ? "border-amber text-ink" : "border-transparent text-soft"}`}>
          <Icon size={24} aria-hidden="true" />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );
}
