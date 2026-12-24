import { useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router-dom";

const tournamentId = (path) => path.match(/^\/tournaments\/(.+)$/)?.[1];
const cardBall = (id) => id && document.querySelector(`[data-ball="${CSS.escape(id)}"]`);

/**
 * Returns the location to draw. When the page changes, a ball rolls across the screen and wipes in the new page.
 * Opening a tournament from its card is different: the ball leaves the card and grows into the page.
 * The styles are in index.css, under "Page changes".
 */
export default function usePageTransition() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const samePage = location.pathname === shown.pathname;

  useLayoutEffect(() => {
    if (samePage) return;
    const show = () => {
      flushSync(() => setShown(location));
      window.scrollTo(0, 0);
    };
    // Not in older browsers, and not wanted by people who turned animations off.
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      queueMicrotask(show);
      return;
    }

    const root = document.documentElement;
    const leaving = cardBall(tournamentId(location.pathname));
    const backTo = tournamentId(shown.pathname);
    if (leaving) leaving.style.viewTransitionName = "ball";
    root.dataset.change = leaving ? "ball" : "wipe";
    let arriving;
    const transition = document.startViewTransition(() => {
      show();
      arriving = !leaving && cardBall(backTo);
      if (arriving) {
        arriving.style.viewTransitionName = "ball";
        root.dataset.change = "ball";
      }
    });
    transition.ready.catch(() => {}); // skipped, because another page was opened meanwhile
    transition.finished.finally(() => {
      if (arriving) arriving.style.viewTransitionName = "";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new address starts a change
  }, [location]);

  return samePage ? location : shown;
}
