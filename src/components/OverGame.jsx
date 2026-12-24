import { useLang } from "../i18n";
import useOver from "../useOver";
import Stumps from "./Stumps";
import Umpire from "./Umpire";

const calls = { 6: "Six!", 4: "Four!", 2: "Two runs", 1: "One run", W: "Bowled!" };
const signals = { 6: "six", 4: "four", W: "out" };

export default function OverGame() {
  const { t } = useLang();
  const { across, height, bat, phase, balls, runs, target, over, bowl, hit } = useOver();
  const last = phase === "ready" ? balls.at(-1) : undefined;
  const won = runs >= target;
  const left = 6 - balls.length;

  let line = t("Tap Hit just as the ball reaches the bat.");
  if (over) line = won ? t("You won with {balls} balls left!", { balls: left }) : t("{runs} short. One more over?", { runs: target - runs });
  else if (balls.length) line = t("Need {runs} from {balls} balls", { runs: target - runs, balls: left });

  let signal = signals[last] || "ready";
  if (over && phase === "ready") signal = won ? "six" : "out";

  return (
    <div className="overflow-hidden rounded-lg border border-board-line bg-board-light">
      <div className="relative">
        <svg viewBox="0 0 640 300" preserveAspectRatio="xMinYMax slice" className="block h-60 w-full sm:h-80" fill="none" aria-hidden="true">
          <path d="M0 0h1400v300H0z" fill="#8cc4dc" />
          <path d="M0 176c60-24 130-6 190-22s120-20 190-4 140 4 210-10 200 12 300 0 300 0 510 10v80H0z" fill="#2f6b45" />
          <path d="M0 200h1400v100H0z" fill="#3f8a4f" />
          <path d="M0 214h1400" stroke="#fff" strokeWidth="4" strokeDasharray="16 5" />
          <path d="M60 254h1340v24H40z" fill="#d9b27c" />
          <path d="M262 254l-8 24" stroke="#fff" strokeWidth="4" />

          <g transform="translate(112 270)">
            <Stumps hit={last === "W"} />
          </g>

          <g strokeLinecap="round" strokeLinejoin="round">
            <path d="m186 194-14 40-4 32M190 194l14 38 4 34" stroke="#f3f5f0" strokeWidth="15" />
            <path d="M168 268h14M208 268h14" stroke="#1f2328" strokeWidth="8" />
            <path d="m188 190 5-38" stroke="#12507b" strokeWidth="28" />
            <circle cx="200" cy="118" r="13" fill="#8d5a3b" />
            <path d="M185 118a15 15 0 0 1 30-3h7l-1 5h-22z" fill="#12507b" />
            <path d="M216 120v10M209 131h8" stroke="#1f2328" strokeWidth="2.5" />
            <g ref={bat} style={{ transform: "rotate(28deg)", transformOrigin: "196px 146px" }}>
              <path d="M196 146v36" stroke="#12507b" strokeWidth="11" />
              <path d="M196 180v22" stroke="#1f2328" strokeWidth="6" />
              <path d="M196 206v46" stroke="#f0d5a2" strokeWidth="13" strokeLinecap="butt" />
              <circle cx="196" cy="184" r="7" fill="#f3f5f0" />
            </g>
          </g>

          <g ref={across} style={{ transform: "translateX(-60px)" }}>
            <g ref={height}>
              <circle r="9" fill="#a3211b" />
              <path d="M-4-8q6 8 0 16" stroke="#fff" strokeWidth="1.8" strokeDasharray="2 1.6" />
            </g>
          </g>
        </svg>
        <p aria-live="polite" className="pointer-events-none absolute right-4 top-4 sm:right-10 sm:top-8">
          {last !== undefined && (
            <span key={balls.length} className="game-call inline-block font-display text-6xl font-extrabold uppercase text-ink sm:text-7xl">
              {t(calls[last])}
            </span>
          )}
        </p>
      </div>

      <div className="flex items-center gap-4 p-4 sm:gap-6 sm:p-5">
        <Umpire signal={signal} className="h-28 sm:h-32" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-3xl font-bold leading-none">
            {t("{runs} of {target} runs", { runs, target })}
          </p>
          <ol className="my-2.5 flex gap-1.5" aria-label={t("This over")}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <li key={i} className={`grid h-8 w-8 place-items-center rounded-full font-display text-lg font-bold ${balls[i] === undefined ? "border-2 border-board-line" : balls[i] === "W" ? "bg-leather text-white" : balls[i] >= 4 ? "bg-amber text-ink" : "bg-white text-ink"}`}>
                {balls[i]}
              </li>
            ))}
          </ol>
          <p>{line}</p>
        </div>
      </div>

      {/* Hitting works on press, not on release, so the timing feels right. A keyboard "click" has detail 0. */}
      <button
        type="button"
        disabled={phase === "hit"}
        onPointerDown={hit}
        onClick={(e) => (phase === "ready" ? bowl() : e.detail === 0 && hit())}
        className={`min-h-[72px] w-full touch-manipulation select-none font-display text-3xl font-extrabold uppercase ${phase === "ready" ? "bg-amber text-ink hover:bg-amber-dark" : "bg-leather text-white"}`}
      >
        {phase !== "ready" ? t("Hit!") : over ? t("Play again") : balls.length ? t("Next ball") : t("Start")}
      </button>
    </div>
  );
}
