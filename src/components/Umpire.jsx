// Arm angles for each signal: 0 hangs down, 90 is straight out, 180 is straight up.
const signals = {
  ready: [10, -10],
  six: [165, -165],
  four: [10, -90],
  wide: [90, -90],
  out: [10, -178],
};

function Arm({ x, angle, wave, finger }) {
  return (
    <g className={`umpire-arm ${wave ? "umpire-wave" : ""}`} style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${x}px 58px` }}>
      <path d={`M${x} 58v40`} stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      <path d={`M${x} 58v40`} stroke="#1f2328" strokeWidth="1.5" strokeDasharray="0 34 6" opacity=".25" />
      <circle cx={x} cy="106" r="6" fill="#8d5a3b" />
      {finger && <path d={`M${x} 108v12`} stroke="#8d5a3b" strokeWidth="5" strokeLinecap="round" />}
    </g>
  );
}

/** The umpire answers for the site: six when something works, out when it does not, wide when a search misses. */
export default function Umpire({ signal = "ready", className = "h-40" }) {
  const [left, right] = signals[signal];
  return (
    <svg viewBox="0 0 160 190" className={`w-auto shrink-0 ${className}`} fill="none" aria-hidden="true">
      <ellipse cx="80" cy="184" rx="36" ry="5" fill="#000" opacity=".18" />
      <path d="M71 122v56M89 122v56" stroke="#1f2328" strokeWidth="15" strokeLinecap="round" />
      <path d="M60 58q0-8 8-8h24q8 0 8 8l4 74H56z" fill="#fff" />
      <path d="M80 52v80M66 104h8M86 104h8" stroke="#1f2328" strokeWidth="1.5" opacity=".3" />
      <path d="m70 50 10 12 10-12" stroke="#a3211b" strokeWidth="4" strokeLinejoin="round" />
      <Arm x={63} angle={left} />
      <Arm x={97} angle={right} wave={signal === "four"} finger={signal === "out"} />
      <circle cx="80" cy="33" r="14" fill="#8d5a3b" />
      <path d="M58 25q22-7 44 0l-1 4q-21-6-42 0z" fill="#fff" stroke="#1f2328" strokeWidth="1.5" />
      <path d="M67 23q0-14 13-14t13 14q-13-4-26 0z" fill="#fff" stroke="#1f2328" strokeWidth="1.5" />
      <path d="M74 40q6 4 12 0" stroke="#1f2328" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
