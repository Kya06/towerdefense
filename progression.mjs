import { picnic } from "./picnic.js";
import { spiderwood } from "./spiderwood.js";
import { honey } from "./honey.js";
import { readFileSync } from "node:fs";
import * as g from "./game.js";
import { Terrain } from "./movement.js";
import { meadow } from "./meadow.js";
import { creek } from "./creek.js";
const types = g.catalog(readFileSync("towers.csv", "utf8"));
const terrain = g.maps.map((map, i) => {
  const world = new Terrain(true);
  [meadow, creek, honey, spiderwood, picnic][i]((...args) => {
    world.place(...args);
    return { scale: {} };
  });
  return world;
});
const positions = [
  [
    [-29, -11],
    [-25, -12],
    [-21, -11],
    [-21, -9],
    [-21, -7],
    [-23, -12],
    [-27, -12],
    [-15, -6],
    [-13, -7],
    [-15, -13],
    [-15, -15],
    [-13, -11],
    [-15, 5],
    [-13, 6],
    [-10, 7],
    [-8, 6],
    [-6, 2],
    [-8, -12],
    [0, 0],
    [-8, -9],
    [-6, -14],
    [-2, -10],
    [2, -13],
    [4, -14],
    [6, -14],
    [8, -13],
    [10, -12],
    [12, -10],
    [12, -8],
    [12, -4],
    [14, 2],
    [18, 4],
  ],
  [
    [17, 3],
    [17, -3],
    [11, 0],
    [20, 3],
    [20, -3],
    [10, 4],
    [10, -4],
    [23, 3],
    [24, -1],
    [29, -10],
    [29, -7],
    [30, -13],
    [27, -10],
    [28, -13],
    [26, -12],
    [20, -10],
    [27, -16],
    [20, -8],
    [28, 8],
    [33, 4],
    [32, 1],
    [31, 6],
    [24, 3],
    [26, 1],
    [29, 11],
    [27, 6],
    [34, 8],
    [35, 14],
    [29, 17],
    [35, 17],
  ],
  [
    [5, -1],
    [9, 1],
    [11, 1],
    [14, 1],
    [15, -1],
    [4, 4],
    [7, 6],
    [1, 4],
    [17, -4],
    [16, -6],
    [15, -8],
    [16, -11],
    [13, 7],
    [16, 6],
    [19, 3],
    [22, 0],
    [21, -7],
    [21, -9],
    [22, -12],
    [24, -14],
    [26, -15],
    [29, -15],
    [31, -14],
    [32, -12],
    [33, -10],
    [33, -6],
    [34, -4],
    [34, 0],
    [32, 2],
    [30, 4],
    [27, 8],
    [25, 11],
  ],
  [
    [-16, -1],
    [-12, 0],
    [-10, 1],
    [-16, 7],
    [-13, 8],
    [-18, 2],
    [-19, 0],
    [-10, 4],
    [-17, -4],
    [-14, -7],
    [-20, 10],
    [-21, 12],
    [-9, -5],
    [-7, -6],
    [-8, 10],
    [-5, 11],
    [-23, 8],
    [-25, 10],
    [-27, 9],
    [-30, 10],
    [-32, 9],
    [-36, 8],
    [-36, 6],
    [-39, 4],
    [25, 6],
    [24, 3],
    [25, 0],
    [27, 2],
    [28, -1],
    [30, -4],
    [32, -2],
    [31, 2],
    [28, 11],
    [29, 14],
    [30, 16],
    [32, 19],
    [38, 17],
    [40, 19],
    [43, 20],
    [45, 20],
  ],
  [
    [22, 10],
    [23, 8],
    [23, 6],
    [24, 10],
    [21, 8],
    [25, 8],
    [21, 6],
    [40, 7],
    [22, 4],
    [25, 5],
    [-16, 5],
    [-19, 5],
    [-21, 4],
    [-23, 4],
    [-24, 6],
    [-26, 7],
    [-13, 5],
    [-12, 7],
    [-22, 0],
    [-24, -1],
    [-25, -4],
    [-28, -7],
    [-30, -8],
    [-32, -9],
    [-34, -10],
    [-36, -9],
    [-36, -6],
    [-36, -3],
    [-37, 0],
    [-37, 3],
    [-35, 6],
    [-33, 8],
    [-30, 8],
    [-10, 9],
    [-8, 10],
    [-10, 6],
    [20, 7],
    [22, 9],
    [24, 10],
    [26, 9],
    [27, 7],
    [25, 6],
    [24, 5],
    [21, 5],
    [18, 10],
    [18, 13],
    [18, 16],
    [13, 17],
    [12, 20],
    [15, 20],
  ],
];
// Same placements and build order on every repeat. Spend between waves and never use the staff.
export function simulate(
  mapIndex,
  difficulty,
  deck,
  stars = 0,
  maxLevel = 3,
  early = false,
  chapter = 0,
) {
  const r = g.run(
    g.difficulties[difficulty],
    typeof stars === "number"
      ? Object.fromEntries(deck.map((id) => [types[id].id, stars]))
      : stars,
    g.maps[mapIndex],
    chapter,
  );
  r.terrain = terrain[mapIndex];
  let elapsed = 0,
    previous = -1,
    point = 0;
  const spots = positions[mapIndex];
  g.begin(r);
  while (r.active && elapsed < 60 * 60) {
    if (previous !== r.cleared) {
      previous = r.cleared;
      while (point < spots.length) {
        const type = types[deck[r.towers.length % deck.length]];
        if (r.cash < type.cost) break;
        const [u, z] = spots[point++];
        const x = u + (mapIndex === 1 ? 14 : 0);
        g.build(r, type, { x, z });
      }
      for (const tower of r.towers)
        if (tower.level < maxLevel)
          g.upgrade(r, tower, tower.level === 3
            ? (tower.type.i === 4 ? "A" : "B")
            : undefined);
    }
    if (early && g.earlyBonus(r)) g.begin(r);
    g.step(r, 1 / 30);
    elapsed += 1 / 30;
  }
  return {
    map: r.map.name,
    mode: r.d.name,
    waves: r.cleared,
    result: r.done,
    hp: r.hp,
    seconds: Math.round(elapsed),
    coins: r.earned,
    gems: r.diamonds,
  };
}
export const plans = [
  ["starter", [0, 0, 2, 1, 1], 0, 3],
  ["mixed", [0, 6, 2, 1, 3], 0, 4],
  ["veteran", [0, 6, 1, 6, 3], { pea_sprout: 2, flintcap: 2 }, 5],
];
export const hivePlans = [
  ["air defense", [0, 4, 1, 2, 0], 0, 4],
  ["mixed", [0, 4, 7, 4, 6], 0, 4],
  ["veteran", [0, 4, 7, 4, 6], { bell_hive: 2, stormcap: 1 }, 6],
];
export const spiderPlans = [
  ["swarm", [4, 4, 6, 4], 0, 5],
  ["mixed", [0, 6, 4, 7, 1], 1, 5],
  ["veteran", [4, 4, 4, 9, 11], { bell_hive: 2, moonshroom: 2 }, 6],
];
export const picnicPlans = [
  ["swarm", [4, 4, 6, 4], 0, 5],
  ["mixed", [4, 4, 4, 9, 11], 1, 5],
  ["veteran", [4, 4, 4, 9, 11], { bell_hive: 3, moonshroom: 2, sun_cup: 2 }, 6],
];
export const buildsByMap = [plans, plans, hivePlans, spiderPlans, picnicPlans];
if (process.argv[1]?.endsWith("progression.mjs")) {
  for (const m of g.maps.keys())
    for (const d of [0, 1, 2])
      for (const [label, ...args] of buildsByMap[m]) {
        const r = simulate(m, d, ...args);
        console.log(
          r.map,
          r.mode,
          label,
          r.waves,
          r.result,
          r.hp,
          r.seconds,
          r.coins,
          r.gems,
        );
      }
}
