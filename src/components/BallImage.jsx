/** The tournament's ball, as decoration. */
export default function BallImage({ ball, ...props }) {
  return <img src={ball === "Leather" ? "/images/leather-ball.webp" : "/images/tennis-ball.webp"} alt="" width="320" height="320" {...props} />;
}
