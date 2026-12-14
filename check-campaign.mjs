// One continuous save. No daily rewards, replays or free upgrades.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as g from "./game.js";
import { buildsByMap, simulate } from "./progression.mjs";

const types = g.catalog(readFileSync("towers.csv", "utf8"));
const player = g.fresh();

function clear(m, d, chapter) {
  const map = g.maps[m], difficulty = g.difficulties[d];
  const stage = [map.name, chapter + 1, difficulty.name].join(" ");
  assert.ok(g.unlocked(player, map), stage);
  assert.deepEqual(g.missingClears(player, map, chapter, d), [], stage);
  const [, order, ranks, cap] = buildsByMap[m][d];
  const deck = new Set(order);
  const finalMeadow = m === 0 && d === 2 && chapter === 2;
  for (const id of deck) {
    const tower = types[id];
    if (!player.owned.includes(id))
      assert.ok(g.buy(player, tower), stage + " needs " + tower.name);
    const rank = finalMeadow ? 3 : typeof ranks === "number" ? ranks : ranks[tower.id] ?? 0;
    while ((player.stars[tower.id] ?? 0) < rank)
      assert.ok(g.addStar(player, tower), stage + " needs diamonds");
  }
  assert.ok(deck.size <= g.deckLimit);
  // Re-equip using the same operations available in the shop.
  for (const id of [...player.deck])
    if (!deck.has(id) && player.deck.length > 1) g.setEquipped(player, id, false);
  for (const id of deck)
    if (!player.deck.includes(id)) assert.ok(g.setEquipped(player, id, true));

  const early = (m === 3 && d === 1 && chapter === 2) ||
    (m === 4 && d === 2 && chapter === 1);
  const result = simulate(m, d, order, player.stars, early || finalMeadow ? 6 : cap, early, chapter);
  assert.equal(result.result, "Victory", stage + " cleared " + result.waves);
  assert.ok(g.recordProgress(player, {
    map, d: difficulty, chapter, done: result.result, cleared: result.waves,
  }));
  player.coins += result.coins;
  player.diamonds += result.gems;
  console.log(g.campaignStars(player), stage, player.coins, "coins", player.diamonds, "diamonds");
}

for (let c = 0; c < 3; c++) for (let m = 0; m < 5; m++) clear(m, 0, c);
for (let m = 0; m < 4; m++) for (let c = 0; c < 3; c++) clear(m, 1, c);
// Keep the original route through Sunny Meadows before Picnic Medium.
for (let c = 0; c < 3; c++) clear(0, 2, c);
for (let c = 0; c < 3; c++) clear(4, 1, c);
for (let m = 1; m < 5; m++) for (let c = 0; c < 3; c++) clear(m, 2, c);
assert.equal(g.campaignStars(player), g.maxStars());
