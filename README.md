# CricFolio

Find a local cricket tournament and register to play, or host your own.

Live: https://cricket-gules.vercel.app

## What it does

- **Play**: tap your city, pick a tournament, and send your entry to the organiser on WhatsApp
- **Host**: list a tournament in four short steps
- **Player card**: add a name, number and photo, and share the card as a picture
- **Matches and rankings**: fixtures, results, and who has the most runs, sixes and wickets
- **One over**: a six ball game, also shown while the server wakes up
- Works in English and Hindi, and is made for phones first

## What is real and what is not

- Tournaments and contact messages use the backend. If it is asleep or down, the site shows sample tournaments and says so.
- A tournament hosted while the backend is down is saved in your browser only.
- There are no accounts. Hosting a tournament gives a private link to `/#/tournaments/<id>/manage`, where the organiser sees entries, adds matches and enters results. A lost link cannot be recovered.
- Player entries go to the backend, and can also be sent on WhatsApp. Tournaments from before the private link take entries on WhatsApp only.
- Matches and rankings come from the backend. Until there are real ones, the samples in `src/data/mockData.js` are shown and labelled.

## Good to know

- Text: the English line in the code is the key, and `src/hi.js` has the Hindi. A test fails if a line has no Hindi.
- Page changes use the browser's View Transitions (`src/usePageTransition.js`). Older browsers just change the page.
- Animations are off for people who turned them off on their device.

## Run it

```
npm install
npm run dev
```

The backend is a separate repo, [backend-for-cricfolio](https://github.com/mathpalnaman/backend-for-cricfolio) (FastAPI and PostgreSQL). `npm run dev` forwards `/api` to `http://127.0.0.1:8000`. To use another server, set `VITE_API_URL` in `.env.local`.

`npm test` runs the tests and `npm run lint` checks the code.

## Built with

React, Vite, Tailwind CSS, React Router and Framer Motion.

## Team

[mathpalnaman](https://github.com/mathpalnaman), [mukul-96](https://github.com/mukul-96), Aarti Mehra and shivam5111.
