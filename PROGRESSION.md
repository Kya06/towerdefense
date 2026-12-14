# Sporebound progression

Each chapter awards one permanent star per difficulty. That gives nine stars per map and 45 across the campaign. Older wins without a chapter count as Chapter 1. Each chapter tracks its own three clears and best waves. The count comes from saved medals, including old Medium wins in the Medium slot. Replays pay coins and diamonds as usual. Existing purchases stay usable at any star count.

The [Bloons TD 6 medal system](https://bloons.fandom.com/wiki/Medals) inspired the separate records for each map and difficulty. Sporebound uses their sum to open the shop in stages. Diamond upgrades are called ranks in the interface and keep the original save key.

## Unlocks and coin prices

Campaign stars unlock both maps and shop tiers. Buying a tower only spends coins.

| Stars | Tower | Coins | Starlight skin at |
| ---: | --- | ---: | ---: |
| 0 | Pea Sprout | 0 | 5 |
| 0 | Boomshroom | 0 | 8 |
| 0 | Frost Fern | 0 | 11 |
| 1 | Thorn Cactus | 150 | 14 |
| 2 | Bell Hive | 320 | 17 |
| 3 | Flintcap | 350 | 19 |
| 4 | Berry Basket | 400 | 21 |
| 6 | Wind Lily | 475 | 23 |
| 7 | Toxic Bloom | 550 | 26 |
| 9 | Dew Bell | 650 | 27 |
| 10 | Stormcap | 800 | 28 |
| 12 | Sun Cup | 950 | 29 |
| 13 | Acorn Vault | 1,100 | 31 |
| 15 | Ember Rose | 1,400 | 32 |
| 16 | Drumroot | 1,750 | 34 |
| 18 | Moonshroom | 2,400 | 35 |
| 20 | Mirror Orchid | 3,000 | 37 |
| 22 | Spore Cannon | 3,800 | 38 |
| 24 | Elder Oak | 4,600 | 40 |
| 25 | Eclipse Bloom | 5,500 | 41 |

The five maps open at 0, 1, 2, 3 and 4 stars. Each star also opens a shop option, a Starlight skin, a village decoration or Endless mode. The last tower opens at 25 stars, leaving 20 first clears. Buying all 17 costs 28,195 of the 39,600 coins available from 45 first clears. Those clears also pay 270 diamonds. Existing purchases stay usable.

Select Rewards on the forest map for the full list. Starlight skins are free to switch on owned towers in the shop. They change the plant colors and keep the gold or teal upgrade base. Village decorations appear automatically.

- 33 stars unlock Plaza flowers
- 36 stars unlock Sun banners
- 39 stars unlock Portal lanterns
- 42 stars unlock Moon lilies
- 43 stars unlock Orchid garden
- 44 stars unlock Golden stars
- 45 stars unlock Champion’s crown

At 30 stars, Endless becomes available on every map and chapter. It starts with Medium resources and continues beyond wave 20 with growing groups and a boss every ten waves. Each cleared wave pays the Medium coin rate. Every fifth wave adds one diamond. Each map and chapter keeps a separate record of waves cleared. Endless grants no campaign stars or full-clear bonus.

At level 1 before armor, Pea Sprout deals 16 damage per second, Bell Hive 50, and Moonshroom 165 rising to 330 on a sustained target. Stormcap deals up to 180 damage across four targets every 1.6 seconds. Farms, control and support towers reward different strategies. Coin price controls permanent access, while planting costs in spores limit how early powerful towers can enter a run.

## Chapters

Each map opens on Chapter 1 Easy. Medium requires Easy in that chapter, and Hard requires Medium. Later chapters also require the same difficulty in the previous chapter. Previously cleared stages remain replayable. Chapter 1 keeps the original waves. Chapter 2 adds an ant swarm to every even wave. Chapter 3 puts a beetle at the front from wave 3 and two extra beetles ahead of the boss or at the end of every fifth wave. Victory pays an extra five waves of coins in Chapter 2 and ten in Chapter 3. The previews, combat forecasts and actual spawn queues share these rules.

## Difficulty across maps

Each step adds about 43 to 50 percent to the enemy health multiplier before rounding. This applies on all three difficulties. Armor reduces incoming damage per hit.

| Map | Health multiplier | Easy boss armor | Easy build | Medium build | Hard build |
| --- | ---: | ---: | --- | --- | --- |
| Sunny Meadows | 1.00 | 0 | Starter | Mixed | Veteran |
| Pebble Creek | 1.50 | 2 | Starter | Mixed | Veteran |
| Honeycomb Hills | 2.15 | 5 | Air defense | Mixed | Veteran |
| Spiderwood | 3.10 | 7 | Swarm | Mixed | Veteran |
| The Forgotten Picnic | 4.50 | 9 | Swarm | Mixed | Veteran |

Run `node progression.mjs` to compare three fixed placement plans on every Chapter 1 stage. The plans in `buildsByMap` spend between waves, respect terrain, use the crowd-control path for Bell Hive, and never fire the staff or call waves early. The test suite also checks three unranked starter build orders with all six levels available. All three lose on the last three Easy maps.

### Easy purchases

1. Save the 120 coins from Sunny Meadows. Thorn Cactus costs 150, so two daily quests can cover the gap if you prefer to buy it first.
2. Pebble Creek pays 240. Buy Bell Hive for 320 and keep 40 for later.
3. Honeycomb Hills pays 360. Buy Flintcap for 350 and keep 50.
4. Use Bell Hive and Flintcap on Spiderwood and Picnic. After all five wins you have 1,130 coins without repeat wins or daily rewards.

Run `node check-campaign.mjs` to test a complete route from a fresh save. It checks unlocks, purchases, loadouts, rank costs and victories in sequence. It clears Easy first, then plays the first four maps on Medium and Sunny Meadows on Hard before returning to Picnic Medium.

### Final challenge

The Chapter 1 Hard Picnic simulation uses Bell Hive at rank 3 and Sun Cup and Moonshroom at rank 2. It builds near the eastern bend first, with three hives for each farm and Moonshroom. It won with 9 health after 3,498 seconds at 1x speed. The run is long and placement matters. These results demonstrate a winning strategy for each stage. Human playtesting is still needed for pacing and difficulty.

The level preview counts enemies from the same spawn queues and health rules as combat. Spiderwood includes every spiderling that hatches if its parent is defeated. A parent that escapes produces no offspring. Rewards assume a full clear and include wave payouts. Replaying a cleared chapter on the same difficulty pays coins and diamonds again without adding another star.
