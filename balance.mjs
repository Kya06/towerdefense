import { readFileSync } from "node:fs";
import * as g from "./game.js";
const types = g.catalog(readFileSync("towers.csv", "utf8"));
// Hard wave 20 with an isolated max-level tower. Support towers get a basic Sprout.
console.log(
  "Tower, path A and path B (health lost / peak boss damage / spores earned)",
);
for (const t of types) {
  const results = [];
  for (const path of ["A", "B"]) {
    const r = g.run(g.difficulties[2]);
    r.cash = 10000;
    const tower = g.build(r, t, { x: -21, z: -10 });
    while (tower.level < 6)
      if (!g.upgrade(r, tower, tower.level === 3 ? path : undefined))
        throw Error(t.name);
    if (!t.dmg) g.build(r, types[0], { x: -25, z: -12 });
    r.wave = 19;
    g.begin(r);
    r.hp = 1000;
    let n = 0,
      damage = 0;
    const cash = r.cash;
    while (!r.cleared && n++ < 9000) {
      g.step(r, 1 / 30);
      if (n % 3 === 0)
        damage = Math.max(
          damage,
          ...r.bugs.filter((a) => a.k === 2).map((a) => a.max - a.hp),
        );
    }
    if (!r.cleared) throw Error(t.name + " " + path + " stalled");
    results.push([1000 - r.hp, Math.round(damage), r.cash - cash].join("/"));
  }
  console.log(t.name, ...results);
}
