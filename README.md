# Mabel's Marmalade Mystery

[![make.fun](https://img.shields.io/badge/make.fun-best--point--and--click--game-ff6b35)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933)](https://nodejs.org/)

A complete, original point-and-click game for the make.fun
**best-point-and-click-game-20261206-2000** bounty. Mabel, a ginger cat,
runs a jam stall at the sunny village fair, and one hour before judging her
prize marmalade jar has vanished. Trade a brass button to Rook the crow,
tempt Bramble the hedgehog out with a strawberry, haul the well bucket up,
then choose how the story ends: accuse, forgive and share, or sell an empty
jar as invisible marmalade. Three chained puzzles, three endings, and NPCs
who remember what you did.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

No build step, no network requests: everything is static files under `game/`,
with all art drawn in code and all sound made with WebAudio.

## Play

- Click the labelled, glowing hotspots to look, take, talk and use things.
- Click an inventory item, then a hotspot, to use it there.
- Keyboard: `1-6` select inventory, `Tab` cycle hotspots, `Enter` activate,
  `M` mute, `R` restart.
- Screenshots of the game itself live in `screenshots/`.
