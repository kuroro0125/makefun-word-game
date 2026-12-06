# WORDLOCK — the locked-letter ladder

**Scope inventory:** 16 campaign stages in 4 chapters · 9 wordfall boards · 3 rack tiers · a daily challenge · a 2,191-word curated dictionary (3–8 letters) · 50+ source modules.

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kuroro0125/makefun-word-game/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kuroro0125/makefun-word-game/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## What it is

WORDLOCK is a browser word game built around one twist: **change one letter at a time — the locked letters never move.** Padlocked positions are frozen for the whole run, so every ladder is a small logic puzzle as much as a vocabulary test. Can you climb from CAT to DAD when the middle letter is padlocked shut — CAT → BAT → BAD → DAD, and the A never moves?

## How to play

- **The Ladder (campaign):** type a real word that differs from the current rung by exactly one letter, never touching a locked position. Reach the goal word at or under par to earn up to 3 stars. Sixteen stages across four chapters, unlocked by the stars you earn.
- **Wordfall:** hunt words in a letter grid. Banked letters fall away and fresh letters drop in, so the board keeps changing under your fingers. Longer words score more; combos build as you chain finds.
- **Rack Rush:** a rack of letters and a ticking clock. Unscramble as many real words as you can before time runs out, across three tiers of increasing size and pressure.
- **Daily Lock:** one fresh ladder every day, seeded by the date. Finish it to grow your streak.
- **Hint keys (Ladder):** spend a key mid-climb and the game points at which letter to change next — re-solved from the rung you are standing on. Earn keys from the stars you win.

Progress, best scores per mode, words found, your longest word, hint keys, and your daily streak all persist between visits.

## Tech

Vanilla JavaScript ES modules on a 1280×800 canvas — no frameworks, no network calls, no external assets. WebAudio oscillator blips for sound, `localStorage` for the save file, and a self-playing demo ladder behind the title screen. Open `game/index.html` and play.
