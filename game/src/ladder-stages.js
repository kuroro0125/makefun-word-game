// ladder-stages.js — The 16 Locked-Letter Ladder stage definitions.
// Every par is the BFS-shortest number of moves under that stage's locks,
// and every locked position holds the same letter in start and goal.
export const STAGES = [
  { id: "L01", chapter: 1, name: "Cat to Dog", start: "CAT", goal: "DOG", locks: [], par: 3 },
  { id: "L02", chapter: 1, name: "Summit to Cellar", start: "TOP", goal: "LOW", locks: [], par: 2 },
  { id: "L03", chapter: 1, name: "Barnyard Swap", start: "HEN", goal: "PIG", locks: [], par: 3 },
  { id: "L04", chapter: 1, name: "First Lock", start: "BEE", goal: "HEN", locks: [1], par: 4 },
  { id: "L05", chapter: 2, name: "Family Resemblance", start: "CAT", goal: "DAD", locks: [1], par: 3 },
  { id: "L06", chapter: 2, name: "Dog Days", start: "DOG", goal: "DRY", locks: [0], par: 5 },
  { id: "L07", chapter: 2, name: "Mob Rule", start: "DOG", goal: "MOB", locks: [1], par: 3 },
  { id: "L08", chapter: 2, name: "Charged Particle", start: "DOG", goal: "ION", locks: [1], par: 4 },
  { id: "L09", chapter: 3, name: "Into the Valley", start: "COLD", goal: "DALE", locks: [2], par: 4 },
  { id: "L10", chapter: 3, name: "Oh Deer", start: "HEAD", goal: "DEER", locks: [1], par: 3 },
  { id: "L11", chapter: 3, name: "Under the Dome", start: "COLD", goal: "DOME", locks: [1], par: 4 },
  { id: "L12", chapter: 3, name: "Small Talk", start: "HEAD", goal: "CHAT", locks: [2], par: 5 },
  { id: "L13", chapter: 4, name: "Polo Weather", start: "COLD", goal: "POLO", locks: [1, 2], par: 4 },
  { id: "L14", chapter: 4, name: "Hush Now", start: "FISH", goal: "HUSH", locks: [2, 3], par: 5 },
  { id: "L15", chapter: 4, name: "Firm Grasp", start: "BRAVE", goal: "GRASP", locks: [1, 2], par: 7 },
  { id: "L16", chapter: 4, name: "Setting the Pace", start: "WATER", goal: "PACES", locks: [1, 3], par: 4 },
];
