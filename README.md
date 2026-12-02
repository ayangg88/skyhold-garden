![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ayangg88/skyhold-garden/reward.svg)

# ☁️ Skyhold

A complete floating sky-garden game for the [make.fun](https://make.fun/c/best-gardening-game-20261201-2200) bounty **"Make the best gardening game"**. Tend 12 open sky beds and 4 glass greenhouse beds on a floating island, read the 3-day forecast, let the bees pollinate your blooms and the ladybugs eat the aphids, compost spare harvests into fertilizer, upgrade your can and install a sprinkler, cook preserves in the kitchen, and fill the Sky Market's orders — the Sky Festival every 28th day pays double. Grow your purse from 60 coins to 400 across a full year of four seasons.

Play it: open `game/index.html` in a desktop browser — no build step, no network requests, everything is local.

## How to play

- **Plant** — pick a seed in the Seed Pouch (left panel), then click an empty bed. Eight crops ripen on different schedules: Skybean 3 days, Cloudberry 4, Windmint 5, Starcarrot 5, Sunpetal 6, Moonmelon 7, Frostlavender 7, Stormpumpkin 8.
- **Water** — the watering can (key `1`) is always in hand. Wet soil grows crops fast; thirsty soil barely grows. The cloud cistern drips +3 💧 into your can every morning.
- **Weather & forecast** — the top bar shows a 3-day forecast. Rain soaks the 12 open beds for free and refills the can; storms bruise open crops (the greenhouse is safe); snow keeps beds damp but slow.
- **Bees & ladybugs** — bees pollinate blooming beds each morning (+25% growth that night); ladybugs each eat one aphid a night. Aphids nibble crops and halve their growth — and never reach the greenhouse. Buy more of both in Upgrades.
- **Compost & fertilizer** — compost 2 spare basket crops into 1 fertilizer, then feed a bed with tool `5` for +30% growth until harvest.
- **Upgrades** — Copper Can (6 💧) → Silver Can (10 💧, 60c) → Golden Can (16 💧, 120c); a Sprinkler (150c) waters all 12 open beds every morning.
- **Harvest** — pick crops with the basket (key `3`) when they flash **RIPE!**.
- **Preserving Kitchen** — 3 recipes turn raw harvests into dear preserves: Cloudberry Jam (3 Cloudberries, 45c), Sunpetal Tea (2 Sunpetals + 1 Windmint, 60c), Moonmelon Chutney (2 Moonmelons + 1 Starcarrot, 75c).
- **Market** — every 7th day is market day, with three special orders that pay a bonus over the sell price. Every 28th day is the **Sky Festival**: four grand orders pay DOUBLE bonuses.
- **Greenhouse** — 4 beds under glass: safe from aphids and storms, and they dry out half as fast — but rain never reaches them, so water them yourself.
- **Seasons** — the calendar at the top tracks all 112 days (Spring → Summer → Autumn → Winter, 28 days each). Each crop loves one season and grows 1.5× faster in it; Frostlavender is the only crop that loves Winter.
- **Win** — reach 400 coins by Day 112 to earn a golden year in the clouds.

Keyboard: `1` can · `2` seeds · `3` basket · `4` shovel · `5` feed · `Space` end day · `S` sell basket · `R` restart.

## What's in the garden

- 16 beds with crops at five growth stages — seed, sprout, growing, blooming, ripe — each crop drawn its own way, with soil-moisture bars, aphid warnings, bee-pollination and fertilizer marks on every bed.
- A 3-day weather forecast, rain that waters for free, storms that bruise open beds, and a glass greenhouse that shelters four beds from it all.
- Bees that pollinate blooms and ladybugs that hunt aphids, a compost bin, can upgrades and a sprinkler.
- A watering can always in hand with a water gauge, a seed pouch and a harvest basket with prices, a season calendar and a forecast on screen.
- A Sky Market with weekly orders, a Sky Festival with double bonuses every 28th day, a preserving kitchen with three recipes, and tiny synthesized sound effects (WebAudio, no files).

## Files

- `game/index.html` — opens the game.
- `game/crops.js` — the eight crops, their schedules, seasons and growth stages.
- `game/beds.js` — the 16 beds (12 open + 4 greenhouse), moisture, planting, watering, fertilizing, harvesting and aphids.
- `game/weather.js` — seasons, weather, the 3-day forecast and the cloud cistern.
- `game/critters.js` — bees that pollinate blooms and ladybugs that eat aphids.
- `game/market.js` — market orders, the Sky Festival, selling and the three preserving recipes.
- `game/upgrades.js` — can upgrades, the sprinkler, beehives, ladybugs and compost.
- `game/render.js` — draws the whole game from the state.
- `game/audio.js` — tiny synthesized sounds (WebAudio, no files).
- `game/main.js` — game state, input, the day cycle and screenshot staging (`?shot=cover|play|harvest|festival`).
- `game/style.css` — sky blues, cloud white, lavender and gold.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `buildDossier`.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `screenshots/` — real renders of the game's own code in a headless browser.

## Run it locally

Open `game/index.html` in a desktop browser, or serve it:

```sh
python3 -m http.server 8080 --directory game
```

To hand the entry in:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Referral

Made with make.fun — referral code `ye9vf8mj`.
