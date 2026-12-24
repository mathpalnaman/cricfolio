import { useEffect, useRef, useState } from "react";

const TRAVEL = 1500; // ms from the bowler's hand to the stumps
const FROM = 660;
const STUMPS = 118;
const BAT = 232;
const CONTACT = (TRAVEL * (FROM - BAT)) / (FROM - STUMPS); // the perfect moment to hit
const EARLY = 300; // a double tap on "Bowl" is not a shot

/** How far off the perfect moment you were, in ms, to runs. Null is a miss. */
export function runsFor(off) {
  if (off <= 55) return 6;
  if (off <= 105) return 4;
  if (off <= 160) return 2;
  if (off <= 220) return 1;
  return null;
}

const flights = {
  6: { x: 700, y: [-60, -90], time: 900 },
  4: { x: 700, y: [262, 262], time: 700 },
  2: { x: 520, y: [262, 262], time: 800 },
  1: { x: 390, y: [262, 262], time: 700 },
};

const newTarget = () => 10 + Math.floor(Math.random() * 6);

/** One over of six balls. The moving parts are animated straight on the elements, so timing does not wait for React. */
export default function useOver() {
  const across = useRef(null); // moves the ball left and right
  const height = useRef(null); // moves it up and down
  const bat = useRef(null);
  const run = useRef(null);
  const timer = useRef(0);
  const [phase, setPhase] = useState("ready"); // ready, bowling, hit
  const [balls, setBalls] = useState([]); // runs per ball, or "W"
  const [target, setTarget] = useState(newTarget);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      run.current?.cancel();
    },
    [],
  );

  const runs = balls.reduce((sum, ball) => sum + (ball === "W" ? 0 : ball), 0);
  const over = runs >= target || balls.length === 6;

  const finish = (result) => {
    setBalls((all) => [...all, result]);
    setPhase("ready");
  };

  const bowl = () => {
    if (over) {
      setBalls([]);
      setTarget(newTarget());
    }
    setPhase("bowling");
    bat.current.getAnimations().forEach((a) => a.cancel());
    const options = { duration: TRAVEL, fill: "both" };
    height.current.animate(
      [
        { transform: "translateY(120px)", easing: "ease-in" },
        { transform: "translateY(262px)", offset: 0.56, easing: "ease-out" },
        { transform: "translateY(212px)", offset: CONTACT / TRAVEL, easing: "linear" },
        { transform: "translateY(206px)" },
      ],
      options,
    );
    run.current = across.current.animate([{ transform: `translateX(${FROM}px)` }, { transform: `translateX(${STUMPS}px)` }], options);
    run.current.onfinish = () => finish("W");
  };

  const hit = () => {
    const now = run.current?.currentTime ?? 0;
    if (phase !== "bowling" || now < EARLY) return;
    setPhase("hit");
    bat.current.animate([{ transform: "rotate(95deg)" }, { transform: "rotate(-24deg)", offset: 0.45 }, { transform: "rotate(-125deg)" }], { duration: 300, fill: "forwards", easing: "ease-in" });
    const result = runsFor(Math.abs(now - CONTACT));
    if (!result) return; // the ball goes on to the stumps

    run.current.onfinish = null;
    timer.current = setTimeout(
      () => {
        const { x, y, time } = flights[result];
        const from = new DOMMatrix(getComputedStyle(across.current).transform).m41;
        run.current = across.current.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${x}px)` }], { duration: time, fill: "both", easing: "ease-out" });
        height.current.animate([{ transform: "translateY(212px)" }, ...y.map((v) => ({ transform: `translateY(${v}px)` }))], { duration: time, fill: "both", easing: "ease-out" });
        run.current.onfinish = () => finish(result);
      },
      Math.max(0, CONTACT - now),
    );
  };

  return { across, height, bat, phase, balls, runs, target, over, bowl, hit };
}
