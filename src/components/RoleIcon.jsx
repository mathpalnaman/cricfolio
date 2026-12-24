const bat = <path d="m24 4-7 7m-1.5-1.5 3 3L9 22q-3 2-5 0t0-5L13.5 7.5z" transform="translate(1 2)" />;
const icons = {
  Batter: bat,
  Bowler: (
    <>
      <circle cx="15" cy="15" r="10.5" />
      <path d="M11 6q8 9 0 18M15.5 5q7.5 10 0 20" strokeDasharray="2.5 2" />
    </>
  ),
  "All-rounder": (
    <>
      <g transform="translate(5 -2) scale(.86)">{bat}</g>
      <circle cx="8" cy="8" r="5" />
    </>
  ),
  Keeper: <path d="M8 27v-7l-4-6q-.5-2.5 2-2l3 3V5.5q1.700-2 3.400 0V13 4q1.700-2 3.400 0v9-8q1.700-2 3.400 0v9-6q1.700-2 3.400 0V19l-2 4v4zM8 23.5h13" />,
};

export default function RoleIcon({ role }) {
  return (
    <svg viewBox="0 0 30 30" className="h-9 w-9 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {icons[role]}
    </svg>
  );
}
