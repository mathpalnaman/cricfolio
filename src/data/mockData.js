import { weekend } from "../dates";

// Everything here is made up, apart from the player stories at the bottom.

export const teams = {
  phantoms: { name: "Phantoms", color: "#2b2d6b", second: "#d9dcf5", pattern: "halves" },
  vipers: { name: "Vipers", color: "#1f6b3a", second: "#c8e36a", pattern: "stripes" },
  titans: { name: "Titans", color: "#12507b", second: "#ffffff", pattern: "hoops" },
  phoenix: { name: "Phoenix", color: "#c8401a", second: "#ffd166", pattern: "sash" },
  strikers: { name: "Strikers", color: "#6b1f3f", second: "#f2b5c4", pattern: "halves" },
  warriors: { name: "Warriors", color: "#1f2328", second: "#f9b200", pattern: "hoops" },
};

export const formats = {
  T10: "T10, 10 overs each",
  T20: "T20, 20 overs each",
  ODI: "One day, 50 overs each",
  Test: "Test, over many days",
};

export const sampleTournaments = [
  {
    id: "sample-1",
    name: "Knowledge Park Premier League",
    city: "Greater Noida",
    state: "Uttar Pradesh",
    venue: "Knowledge Park Ground 2",
    organizer: "KP Sports Club",
    start: weekend(1),
    end: weekend(3, "sun"),
    category: "Open",
    ball: "Tennis",
    format: "T10",
    guidelines: "11 players and 4 substitutes per team. Reporting time is 30 minutes before the toss. Coloured kit, no spikes.",
  },
  {
    id: "sample-2",
    name: "Yamuna Cup",
    city: "Delhi",
    state: "Delhi",
    venue: "Yamuna Sports Ground, Pitch A",
    organizer: "East Delhi Cricket Group",
    start: weekend(2),
    end: weekend(5, "sun"),
    category: "Open",
    ball: "Leather",
    format: "T20",
    guidelines: "White ball, coloured kit. Helmets are compulsory for batters and the wicketkeeper. Neutral umpires for every match.",
  },
  {
    id: "sample-3",
    name: "Pink City Under 19 Trophy",
    city: "Jaipur",
    state: "Rajasthan",
    venue: "Jaipur Youth Cricket Ground",
    organizer: "Jaipur Youth Sports",
    start: weekend(3),
    end: weekend(4, "sun"),
    category: "Under 19",
    ball: "Leather",
    format: "T20",
    guidelines: "Players must be under 19 on the first day. Bring proof of age and one passport photo.",
  },
  {
    id: "sample-4",
    name: "Office Cricket Weekend",
    city: "Gurugram",
    state: "Haryana",
    venue: "Sector 38 Turf",
    organizer: "Weekend Sixers",
    start: weekend(2),
    end: weekend(2, "sun"),
    category: "Corporate",
    ball: "Tennis",
    format: "T10",
    guidelines: "Every player needs an office ID card. Up to two teams from one company.",
  },
  {
    id: "sample-5",
    name: "Lake City Leather Ball League",
    city: "Bhopal",
    state: "Madhya Pradesh",
    venue: "Old Campus Ground",
    organizer: "Bhopal Club Cricket",
    start: weekend(4),
    end: weekend(8, "sun"),
    category: "Regional",
    ball: "Leather",
    format: "ODI",
    guidelines: "League stage and then semi-finals. White kit. Lunch is provided on match days.",
  },
  {
    id: "sample-6",
    name: "Night Turf Tennis Cup",
    city: "Noida",
    state: "Uttar Pradesh",
    venue: "Sector 62 Box Turf",
    organizer: "Turf Nights",
    start: weekend(1),
    end: weekend(1, "sun"),
    category: "Open",
    ball: "Tennis",
    format: "T10",
    guidelines: "Matches start at 7 pm under lights. 8 players a side. The side net is worth 2 runs.",
  },
];

export const fixtures = [
  { id: 1, home: "phantoms", away: "vipers", date: weekend(0), time: "8:00 am", venue: "Knowledge Park Ground 2" },
  { id: 2, home: "titans", away: "phoenix", date: weekend(0), time: "12:30 pm", venue: "Knowledge Park Ground 2" },
  { id: 3, home: "strikers", away: "warriors", date: weekend(0, "sun"), time: "8:00 am", venue: "Yamuna Ground, Pitch A" },
  { id: 4, home: "vipers", away: "titans", date: weekend(1), time: "8:00 am", venue: "Yamuna Ground, Pitch A" },
  { id: 5, home: "warriors", away: "phantoms", date: weekend(1, "sun"), time: "9:00 am", venue: "Knowledge Park Ground 2" },
];

export const results = [
  { id: 6, home: "phantoms", away: "titans", date: weekend(-1, "sun"), venue: "Knowledge Park Ground 2", homeScore: "142/6", homeOvers: "20", awayScore: "138/9", awayOvers: "20", winner: "phantoms", margin: 4, by: "runs" },
  { id: 7, home: "vipers", away: "strikers", date: weekend(-1), venue: "Yamuna Ground, Pitch A", homeScore: "96", homeOvers: "17.2", awayScore: "97/3", awayOvers: "13.4", winner: "strikers", margin: 7, by: "wickets" },
  { id: 8, home: "phoenix", away: "warriors", date: weekend(-1), venue: "Yamuna Ground, Pitch A", homeScore: "171/5", homeOvers: "20", awayScore: "155/8", awayOvers: "20", winner: "phoenix", margin: 16, by: "runs" },
];

const columns = ["name", "team", "state", "matches", "runs", "balls", "fours", "sixes", "highest", "ballsBowled", "conceded", "wickets"];
export const players = [
  ["Aman Rawat", "phantoms", "Uttar Pradesh", 6, 284, 196, 27, 13, 78, 12, 21, 0],
  ["Farhan Qureshi", "vipers", "Delhi", 6, 251, 188, 24, 9, 66, 0, 0, 0],
  ["Nikhil Bisht", "titans", "Uttarakhand", 5, 238, 151, 18, 16, 91, 60, 88, 3],
  ["Sandeep Yadav", "phoenix", "Haryana", 6, 219, 171, 21, 7, 58, 114, 139, 8],
  ["Ishaan Kulkarni", "strikers", "Maharashtra", 6, 207, 164, 22, 5, 61, 0, 0, 0],
  ["Dev Solanki", "warriors", "Rajasthan", 5, 192, 119, 12, 15, 70, 24, 41, 1],
  ["Rohan Negi", "phantoms", "Uttarakhand", 6, 176, 149, 16, 4, 49, 126, 134, 9],
  ["Imran Sheikh", "titans", "Madhya Pradesh", 6, 158, 137, 15, 3, 44, 0, 0, 0],
  ["Kartik Malhotra", "vipers", "Delhi", 6, 131, 102, 11, 5, 39, 132, 127, 12],
  ["Yash Thakur", "phoenix", "Uttar Pradesh", 6, 88, 71, 7, 3, 31, 138, 121, 14],
  ["Vikram Chauhan", "warriors", "Haryana", 5, 64, 58, 5, 2, 22, 120, 143, 11],
  ["Arjun Pillai", "strikers", "Maharashtra", 6, 41, 44, 3, 1, 17, 144, 118, 10],
  ["Mohit Saini", "phantoms", "Rajasthan", 6, 27, 31, 2, 0, 11, 141, 152, 13],
  ["Deepak Rana", "titans", "Uttar Pradesh", 5, 19, 22, 1, 0, 9, 114, 104, 9],
].map((row, i) => ({ id: i + 1, ...Object.fromEntries(columns.map((key, k) => [key, row[k]])) }));

// Real players and real stories.
export const smallTownStories = [
  { name: "M.S. Dhoni", town: "Ranchi", story: "Checked train tickets at Kharagpur station before he captained India to the 2011 World Cup." },
  { name: "Mohammed Shami", town: "Sahaspur, Amroha", story: "Left his village for Kolkata as a teenager, to find a club that would let him bowl." },
  { name: "T. Natarajan", town: "Chinnappampatti, Salem", story: "Learnt his yorkers in tennis-ball cricket, then played all three formats for India on one tour." },
  { name: "Umesh Yadav", town: "Near Nagpur", story: "A coal mine worker’s son who hardly touched a leather ball until he was about 19." },
  { name: "Pravin Tambe", town: "Mumbai", story: "Played club cricket for two decades. Got his IPL debut at 41." },
];
