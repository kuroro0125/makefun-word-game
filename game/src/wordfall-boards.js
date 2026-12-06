// wordfall-boards.js — Board definitions for WORDFALL, the falling-tile word hunt.
// Plants are dictionary words seeded into each board; every plant fits its board.
export const BOARDS = [
  { id: "W1", name: "First Rain", size: 4, seconds: 60, targetScore: 300, plants: ["CAT", "DOG", "FISH", "BIRD"] },
  { id: "W2", name: "Puddle Jump", size: 4, seconds: 60, targetScore: 450, plants: ["HEN", "PIG", "BEAR", "LION", "STARE"] },
  { id: "W3", name: "Downpour", size: 4, seconds: 60, targetScore: 600, plants: ["COLD", "WARM", "RAIN", "HAIL", "BRAVE"] },
  { id: "W4", name: "Steady Shower", size: 5, seconds: 90, targetScore: 700, plants: ["APPLE", "GRAPE", "WATER", "TABLE"] },
  { id: "W5", name: "Cloudburst", size: 5, seconds: 90, targetScore: 900, plants: ["BRAVE", "GRAVE", "STARE", "TEARS", "RATES"] },
  { id: "W6", name: "Monsoon Season", size: 5, seconds: 90, targetScore: 1100, plants: ["LATER", "WATER", "STARE", "TEARS", "RATES", "APPLE"] },
  { id: "W7", name: "The Deluge", size: 6, seconds: 120, targetScore: 1300, plants: ["STARE", "TEARS", "RATES", "WATER", "LATER"] },
  { id: "W8", name: "Flash Flood", size: 6, seconds: 120, targetScore: 1600, plants: ["BRAVE", "GRAVE", "GRAPE", "APPLE", "TABLE", "CABLE"] },
  { id: "W9", name: "Perfect Storm", size: 6, seconds: 120, targetScore: 2000, plants: ["WAVES", "BEACH", "WATER", "APPLE", "GRAPE", "CABLE"] },
];
