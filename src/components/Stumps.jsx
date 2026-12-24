/** Three stumps standing on y=0 around x=0. When hit, the bails fly and the stumps lean. */
export default function Stumps({ hit }) {
  return (
    <g className={hit ? "stumps-hit" : ""} fill="none" strokeLinecap="round">
      <g stroke="#e8c383" strokeWidth="5">
        {[-10, 0, 10].map((x) => (
          <path key={x} className="stump" d={`M${x} 0V-68`} style={{ transformOrigin: `${x}px 0` }} />
        ))}
      </g>
      <g stroke="#a3211b" strokeWidth="4">
        <path className="bail" d="M-10-71h9" />
        <path className="bail" d="M1-71h9" />
      </g>
    </g>
  );
}
