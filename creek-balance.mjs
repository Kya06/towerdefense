import { readFileSync } from "node:fs";
import * as g from "./game.js";
import { Terrain } from "./movement.js";
import { creek } from "./creek.js";
const types = g.catalog(readFileSync("towers.csv", "utf8")),
  map = g.maps[1],
  world = new Terrain(true);
creek((...args) => {
  world.place(...args);
  return { scale: {} };
});
function trial(seed, armor) {
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const r = g.run(g.difficulties[0], {}, map);
  r.terrain = world;
  let prev = -1;
  g.begin(r);
  while (r.active) {
    if (prev !== r.cleared) {
      prev = r.cleared;
      for (let j = 0; j < 90 && r.towers.length < 9; j++) {
        const t = types[[0, 1, 2, 0, 1][r.towers.length % 5]];
        if (t.cost > r.cash) break;
        const lane = map.routes[r.towers.length % 2].trail;
        const p = lane[Math.floor(rand() * lane.length)];
        const a = rand() * 6.28,
          rad = 2.2 + rand() * 2.2;
        g.build(r, t, {
          x: p.x + Math.cos(a) * rad,
          z: p.z + Math.sin(a) * rad,
        });
      }
      for (const t of r.towers)
        if (t.level < 4) g.upgrade(r, t, t.level === 3 ? "A" : undefined);
    }
    g.step(r, 1 / 30);
    for (const b of r.bugs) if (b.crown && armor !== null) b.armor = armor;
  }
  return r.done === "Victory" ? "W" : r.cleared;
}
for (const armor of [5, null]) {
  const results = Array.from({ length: 24 }, (_, i) =>
    trial(2467 * (1 + i), armor),
  );
  console.log(
    armor ?? "Live",
    results.join(" "),
    results.filter((a) => a === "W").length,
  );
}
