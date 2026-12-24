// Every game on the site. To add one: put its files in games/<slug>/, run
// `npm run build:games`, add cover.jpg, then add an entry here. The first entry
// is the big one on the home page; the rest appear below it.
export interface Game { slug: string; name: string; line: string; description: string; genre: string }
export const GAMES: Game[] = [{
  slug: "tuk-tuk-sky",
  name: "Tuk Tuk Sky",
  line: "Race a tuk-tuk above the rooftops and cut your rivals’ kites.",
  description: "A free 3D tuk-tuk racing game. Drive above a festival city, jump the gaps, collect chai for boosts and cut your rivals’ kites. A new track every day.",
  genre: "Racing"
}, {
  slug: "toofan",
  name: "Toofan",
  line: "A tornado is crossing the farm. Pick from twelve vehicles and get closer to it than anyone else.",
  description: "A free 3D tornado chase game. Drive one of twelve vehicles through a thunderstorm on Indian farmland, dodge lightning, shelter when it turns on you and score by staying close to the storm.",
  genre: "Driving"
}, {
  slug: "last-light",
  name: "Last Light",
  line: "Race a hand-painted rickshaw along a sunset coast, up a monsoon ghat and across the desert.",
  description: "A free 3D rickshaw race with realistic graphics. Three maps: a sunset coast, a monsoon ghat and a desert morning. Tip onto two wheels in the bends and beat your rival to the finish.",
  genre: "Racing"
}, {
  slug: "after-closing",
  name: "After Closing",
  line: "Night shift in a wedding showroom. The mannequins move when you look away. Contains a jump scare.",
  description: "A free 3D horror game. You are the night guard in a wedding showroom. Find the keys, switch on the power and get out while the mannequins creep closer.",
  genre: "Horror"
}, {
  slug: "before-the-rain",
  name: "Before the Rain",
  line: "Six people stranded, three free seats, and a tsunami on the way. Drive the island and get them out.",
  description: "A free open-world 3D rescue game. Drive a jeep around a storm-hit island, pick up six stranded people and reach high ground when the tsunami siren sounds.",
  genre: "Open world"
}];
export const gamePath = (game: Game) => `/games/${game.slug}/`;
