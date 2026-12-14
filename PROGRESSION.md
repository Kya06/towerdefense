# Sporebound progression

Each chapter awards one permanent star per difficulty. That gives nine stars per map and 45 across the campaign. Older wins without a chapter count as Chapter 1. Each chapter tracks its own three clears and best waves. The count comes from saved medals, including old Medium wins in the Medium slot. Replays pay coins and diamonds as usual. Existing purchases stay usable at any star count.

The [Bloons TD 6 medal system](https://bloons.fandom.com/wiki/Medals) inspired the separate records for each map and difficulty. Sporebound uses their sum to open the shop in stages. Diamond upgrades are called ranks in the interface and keep the original save key.

## Unlocks and coin prices

Campaign stars unlock both maps and shop tiers. Buying a tower only spends coins.

| Stars | Map access | Towers available to buy |
| ---: | --- | --- |
| 0 | Sunny Meadows | Pea Sprout, Boomshroom and Frost Fern are free |
| 1 | Pebble Creek | Thorn Cactus 150 |
| 2 | Honeycomb Hills | Bell Hive 320 |
| 3 | Spiderwood | Flintcap 350 |
| 4 | The Forgotten Picnic | Berry Basket 400 |
| 6 | | Wind Lily 475 |
| 8 | | Toxic Bloom 550 |
| 10 | | Dew Bell 650 |
| 12 | | Stormcap 800 |
| 15 | | Sun Cup 950 |
| 18 | | Acorn Vault 1,100 |
| 22 | | Ember Rose 1,400 |
| 26 | | Drumroot 1,750 |
| 30 | | Moonshroom 2,400 |
| 45 | Campaign complete | All options remain available |

Clearing all 45 stages once pays 39,600 coins and 270 diamonds. Buying all thirteen costs 11,295 coins. The last tower opens with 15 stages left, so players who clear Easy and Medium first can use it for the whole Hard campaign. Earlier purchases stay owned and equipped even below the new thresholds.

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

Run `node check-campaign.mjs` to test a complete route from a fresh save. It checks unlocks, purchases, loadouts, rank costs and victories in sequence. It clears Easy first, then earns Moonshroom through the first four maps on Medium and all three Sunny Meadows chapters on Hard.

### Final challenge

The Chapter 1 Hard Picnic simulation uses Bell Hive at rank 3 and Sun Cup and Moonshroom at rank 2. It builds near the eastern bend first, with three hives for each farm and Moonshroom. It won with 9 health after 3,498 seconds at 1x speed. The run is long and placement matters. These results demonstrate a winning strategy for each stage. Human playtesting is still needed for pacing and difficulty.

The level preview counts enemies from the same spawn queues and health rules as combat. Spiderwood includes every spiderling that hatches if its parent is defeated. A parent that escapes produces no offspring. Rewards assume a full clear and include wave payouts. Replaying a cleared chapter on the same difficulty pays coins and diamonds again without adding another star.
