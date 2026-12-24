import { useSyncExternalStore } from "react";
import hi from "./hi.js";

const KEY = "cricfolio-lang";
const listeners = new Set();
let lang = "en";
try {
  lang = localStorage.getItem(KEY) || (navigator.language.startsWith("hi") ? "hi" : "en");
} catch {
  // storage is blocked, so start in English
}
document.documentElement.lang = lang;

export function setLang(next) {
  lang = next;
  document.documentElement.lang = next; // dates.js reads this
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // still works until the page is closed
  }
  listeners.forEach((update) => update());
}

/** t("In {matches} matches", { matches: 6 }). The English text is the key, and hi.js has the Hindi. */
function t(text, values = {}) {
  if (import.meta.env.DEV && lang === "hi" && !(text in hi)) console.warn("No Hindi for:", text);
  const line = (lang === "hi" && hi[text]) || text;
  return line.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

export function useLang() {
  const current = useSyncExternalStore(
    (update) => {
      listeners.add(update);
      return () => listeners.delete(update);
    },
    () => lang,
  );
  return { lang: current, t };
}
