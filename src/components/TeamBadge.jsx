import { teams } from "../data/mockData";

const patterns = {
  halves: <path d="M20 0h20v48H20z" />,
  stripes: <path d="M5 0h6v48H5zM17 0h6v48h-6zM29 0h6v48h-6z" />,
  hoops: <path d="M0 8h40v7H0zM0 24h40v7H0z" />,
  sash: <path d="M0 2 40 34v13L0 15z" />,
};

/** Shield in the team's colours. */
export default function TeamBadge({ team, className = "h-12" }) {
  const { name, color, second, pattern } = teams[team];
  const clip = `shield-${team}`;
  return (
    <svg viewBox="0 0 40 48" className={`w-auto shrink-0 ${className}`} aria-hidden="true">
      <clipPath id={clip}>
        <path d="M2 3h36v22c0 11-8 17-18 21C10 42 2 36 2 25z" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d="M0 0h40v48H0z" fill={color} />
        <g fill={second}>{patterns[pattern]}</g>
        <circle cx="20" cy="22" r="11" fill={color} />
      </g>
      <text x="20" y="28" textAnchor="middle" fill="#fff" fontFamily="Barlow Condensed" fontWeight="800" fontSize="17">
        {name[0]}
      </text>
      <path d="M2 3h36v22c0 11-8 17-18 21C10 42 2 36 2 25z" fill="none" stroke="#1f2328" strokeWidth="2" />
    </svg>
  );
}
