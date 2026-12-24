import { useLang } from "../i18n";
import Umpire from "./Umpire";

/** Shown above the button when a form is not ready. */
export default function FormErrors({ errors }) {
  const { t } = useLang();
  const { submit, ...fields } = errors;
  const count = Object.values(fields).filter(Boolean).length;
  if (!submit && !count) return null;
  return (
    <div role="alert" className="flex items-center gap-4 rounded bg-board px-4 pt-3 text-white">
      <Umpire signal="out" className="h-24" />
      <p className="pb-3 text-lg font-semibold">{submit || (count === 1 ? t("Not out yet! 1 thing to fix above.") : t("Not out yet! {count} things to fix above.", { count }))}</p>
    </div>
  );
}
