import { Link } from "react-router-dom";
import { useLang } from "../i18n";

const parts = [
  { title: "Play", to: "/tournaments", text: "Tap your city, pick a tournament, and send your entry on WhatsApp." },
  { title: "Host", to: "/host", text: "List your own tournament in four short steps." },
  { title: "Your player card", to: "/playerform", text: "Add your name and photo, and share the card with your team." },
  { title: "Matches and rankings", to: "/leaderboard", text: "Fixtures, results and rankings, added by the organisers." },
];

export default function About() {
  const { t } = useLang();
  return (
    <div className="wrap py-10">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_24rem]">
        <div>
          <h1 className="title">{t("About CricFolio")}</h1>
          <div className="mt-5 max-w-prose space-y-4 text-lg">
            <p>{t("Many local tournaments still run on a WhatsApp forward and a notebook. If you are not in the right group, you never hear about them.")}</p>
            <p>{t("Four of us built CricFolio at college to put them in one place, so any player can find a match by city.")}</p>
          </div>
        </div>
        <img src="/images/young-batter.webp" alt={t("A young batter pulling on gloves beside the stumps")} width="800" height="533" className="aspect-[4/3] w-full rounded-lg object-cover" />
      </div>

      <div className="seam my-12" aria-hidden="true" />

      <h2 className="text-4xl">{t("What you can do here")}</h2>
      <ul className="mt-6 grid gap-x-12 sm:grid-cols-2">
        {parts.map((part) => (
          <li key={part.title} className="border-t border-line py-6">
            <h3 className="text-3xl leading-none">
              <Link to={part.to} className="hover:text-leather hover:underline hover:underline-offset-4">
                {t(part.title)}
              </Link>
            </h3>
            <p className="mt-2 text-lg text-soft">{t(part.text)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
