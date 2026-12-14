import { Terrain } from "./movement.js";
import { meadow } from "./meadow.js";
import test from "node:test";
import assert from "node:assert/strict";
import * as g from "./game.js";
import { readFileSync } from "node:fs";
const types = g.catalog(readFileSync("towers.csv", "utf8"));
import { simulate, buildsByMap } from "./progression.mjs";
test("tower categories group attacks, status effects, income and team support", () => {
  const grouped = Object.groupBy(types, (tower) => tower.role);
  assert.deepEqual(Object.keys(grouped).sort(), [
    "Effect",
    "Farm",
    "Shooter",
    "Splash",
    "Support",
  ]);
  assert.deepEqual(
    grouped.Farm.map((t) => t.id),
    ["sun_cup", "berry_basket", "acorn_vault"],
  );
  assert.deepEqual(
    grouped.Support.map((t) => t.id),
    ["drumroot", "wind_lily", "ember_rose", "mirror_orchid", "elder_oak"],
  );
  for (const role of ["Shooter", "Splash", "Effect"])
    assert.ok(grouped[role].length > 1);
});
test("starter ownership, purchase guard and five slots", () => {
  const p = g.fresh();
  assert.deepEqual(p.owned, [0, 1, 2]);
  assert.equal(g.buy(p, types[3]), false);
  p.coins = 820;
  assert.equal(g.buy(p, types[3]), false);
  p.medals = [0, 1, 2];
  for (const t of [types[3], types[4], types[6]]) {
    assert.equal(g.buy(p, t), true);
    assert.equal(g.buy(p, t), false);
  }
  assert.equal(p.coins, 0);
  assert.deepEqual(p.deck, [0, 1, 2, 3, 4]);
  assert.equal(p.owned.length, 6);
});
test("editing a loadout keeps ownership, unique slots and at least one tower", () => {
  const p = g.fresh();
  assert.equal(g.setEquipped(p, 3, true), false);
  assert.equal(g.setEquipped(p, 1, true), false);
  assert.ok(g.setEquipped(p, 1, false));
  assert.ok(g.setEquipped(p, 2, false));
  assert.equal(g.setEquipped(p, 0, false), false);
  assert.deepEqual(p.owned, [0, 1, 2]);
  p.owned.push(3, 4, 5);
  for (const i of [2, 1, 3, 4]) assert.ok(g.setEquipped(p, i, true));
  assert.equal(g.setEquipped(p, 5, true), false);
  assert.deepEqual(p.deck, [0, 2, 1, 3, 4]);
});
test("each stage needs the preceding difficulty and the same difficulty in the preceding chapter", () => {
  for (const map of g.maps) {
    for (const c of map.chapters.keys()) for (const d of g.difficulties.keys()) {
      const p = g.fresh();
      const missing = () => g.missingClears(p, map, c, d).length;
      assert.equal(missing(), Number(c > 0) + Number(d > 0));
      if (c) p.medals.push(g.medalId(map, d, c - 1));
      assert.equal(missing(), Number(d > 0));
      if (d) p.medals.push(g.medalId(map, d - 1, c));
      assert.equal(missing(), 0);
    }
  }
  assert.deepEqual(g.missingClears(g.readProfile({medals:[2]}), g.maps[0], 0, 2), []);
});
test("building respects the trail, available funds and tower spacing", () => {
  const r = g.run(g.difficulties[2]);
  assert.ok(!g.build(r, types[0], { x: -20, z: 1 }));
  assert.ok(!g.build(r, types[11], { x: -27, z: -12 }));
  assert.ok(g.build(r, types[1], { x: -27, z: -12 }));
  assert.ok(!g.build(r, types[0], { x: -27, z: -11 }));
  assert.equal(r.cash, 150);
});
test("unprotected Heartshroom falls and completed wave rewards remain", () => {
  const r = g.run(g.difficulties[2]);
  for (let i = 0; i < 2; i++) {
    g.begin(r);
    for (let n = 0; r.active && n < 6000; n++) g.step(r, 1 / 60);
  }
  assert.equal(r.done, "Defeat");
  assert.equal(r.earned, 10);
});
test("every shop and starter model has a usable effect", () => {
  assert.equal(types.length, 20);
  for (const t of types) {
    const r = g.run(g.difficulties[0]);
    const a = g.build(r, t, { x: -33, z: -17 });
    const cash = r.cash;
    const other =
      t.role === "Support" ? g.build(r, types[0], { x: -30, z: -17 }) : null;
    g.begin(r);
    const shots = [];
    for (let n = 0; n < 150; n++)
      g.step(r, 1 / 60, {}, (from, to, id) => shots.push(id));
    if (t.i === 9) {
      for (let n = 0; n < 6000 && !r.cleared; n++) g.step(r, 1 / 60);
      assert.equal(r.cash, cash + 95);
    } else if (t.i === 10) {
      other.cd = 1;
      g.step(r, 0.1);
      assert.ok(Math.abs(other.cd - 0.88) < 0.00001);
    } else if (t.i === 12) {
      const target = r.bugs[0];
      target.hp = 0;
      target.x = a.x;
      target.z = a.z;
      g.step(r, 1 / 60);
      assert.equal(r.cash, cash + 8);
    } else if (t.i === 13) {
      for (let n = 0; n < 6000 && !r.cleared; n++) g.step(r, 1 / 60);
      assert.equal(r.cash, cash + 55 + 51);
    } else if (t.i === 14) assert.equal(g.effectiveRange(r, other), 9.5);
    else if (t.i === 15) assert.ok(Math.abs(other.aura.boost - 0.15) < 1e-6);
    else if (t.i === 16) assert.equal(a.source, other);
    else if (t.i === 18) assert.equal(other.aura.boost, 0.08);
    else assert.ok(shots.includes(t.i), t.name);
  }
});

for (const [i, map] of g.maps.entries()) {
  const builds = buildsByMap[i];
  for (const [j, d] of g.difficulties.entries())
    test(map.name + " " + d.name + " victory and rewards", () => {
      const r = simulate(i, j, ...builds[j].slice(1));
      assert.equal(r.result, "Victory");
      assert.equal(r.waves, d.waves);
      assert.equal(r.coins, g.payouts(map, d).totalCoins);
      assert.equal(r.gems, 3 * d.reward);
    });
  test(map.name + " Medium challenges the basic build", () => {
    assert.equal(simulate(i, 1, ...buildsByMap[0][0].slice(1)).result, "Defeat");
  });
  if (i >= 2) test(map.name + " Easy challenges unranked starters", () => {
    for (const deck of [[0, 0, 2, 1, 1], [0, 0, 0, 1, 2], [0]])
      assert.equal(simulate(i, 0, deck, 0, 6).result, "Defeat");
  });
}
test("Level previews count scheduled enemies and every possible hatchling", () => {
  for (const map of g.maps) for (const chapter of map.chapters.keys()) for (const d of g.difficulties) {
    const preview = g.levelPreview(map, d, chapter);
    const counts = new Map();
    for (let n = 1; n <= d.waves; n++) {
      const r = g.run(d, {}, map, chapter);
      r.wave = n - 1;
      g.begin(r);
      for (const k of r.waves[0].queue) {
        const name = map.enemies[k];
        counts.set(name, (counts.get(name) || 0) + 1);
      }
      const extra = r.waves[0].total - r.waves[0].queue.length;
      if (extra) counts.set("Spiderling", (counts.get("Spiderling") || 0) + extra);
    }
    assert.equal(preview.total, [...counts.values()].reduce((a,b) => a+b, 0));
    for (const e of preview.enemies) {
      assert.equal(e.count, counts.get(e.name));
      assert.ok(e.minHp > 0 && e.minHp <= e.maxHp);
      if (e.boss) assert.equal(e.firstWave, 10);
    }
  }
});
test("Chapter wins persist separately and earn one star each", () => {
  const map = g.maps[0], d = g.difficulties[0];
  const p = g.readProfile({ medals: [1], bestWaves: { 0: 4 } });
  const r = g.run(d, {}, map, 2);
  r.done = "Victory";
  r.cleared = d.waves;
  assert.ok(g.recordProgress(p, r));
  const saved = g.readProfile(JSON.parse(JSON.stringify(p)));
  assert.equal(g.progress(saved, map).complete, 34);
  assert.equal(g.campaignStars(saved), 2);
  assert.equal(g.progress(saved, map).medals, 2);
  assert.equal(g.maxStars(map), 9);
  assert.equal(g.maxStars(), 45);
  assert.ok(!saved.medals.includes(g.medalId(map, 0)));
  assert.equal(g.recordProgress(saved, r), false);
  assert.deepEqual(map.chapters.map((_, c) => g.payouts(map, d, c).totalCoins), [120, 150, 180]);
  assert.equal(new Set(map.chapters.map((_, c) => g.levelPreview(map, d, c).total)).size, 3);
});
test("Campaign stars open maps and best waves count once", () => {
  const p = g.fresh(),
    [a, b] = g.maps;
  assert.ok(g.unlocked(p, a));
  assert.ok(!g.unlocked(p, b, false));
  const r = g.run(g.difficulties[0]);
  r.cleared = 8;
  g.recordProgress(p, r);
  r.cleared = 2;
  g.recordProgress(p, r);
  assert.equal(g.progress(p).complete, 8);
  r.cleared = 10;
  r.done = "Victory";
  g.recordProgress(p, r);
  g.recordProgress(p, r);
  assert.deepEqual(g.progress(p), {
    medals: 1,
    complete: 10,
    total: 900,
    percent: 1,
  });
  assert.equal(g.progress(p, b).percent, 0);
  assert.ok(g.unlocked(g.readProfile({ medals: [0] }), b));
  assert.ok(g.unlocked(g.readProfile({ medals: [1] }), b));
});
test("Creek routes share a goal, reject water builds and spawn a crowned boss", () => {
  const r = g.run(g.difficulties[0], {}, g.maps[1]);
  assert.ok(!g.build(r, types[0], { x: -4, z: 6 }));
  for (const lane of r.map.routes)
    assert.deepEqual(lane.trail.at(-1), r.map.end);
  r.wave = 9;
  g.begin(r);
  for (let i = 0; i < 30 * 20; i++) g.step(r, 1 / 30);
  assert.equal(new Set(r.bugs.map((b) => b.lane)).size, 2);
  assert.ok(r.bugs.some((b) => b.crown && b.armor === 2));
  for (const d of g.difficulties.slice(1)) {
    const harder = g.run(d, {}, g.maps[1]);
    harder.wave = 9;
    g.begin(harder);
    for (let i = 0; i < 600; i++) g.step(harder, 1 / 30);
    assert.ok(harder.bugs.some((b) => b.crown && b.armor === 5));
  }
});
test("Only the strongest full-wave Drumroot heals, up to starting health", () => {
  for (const [start, hp] of [
    [90, 92],
    [99, 100],
  ]) {
    const r = g.run(g.difficulties[0]);
    r.hp = start;
    r.cash = 2000;
    for (const x of [-29, -25]) assert.ok(g.build(r, types[10], { x, z: -12 }));
    g.begin(r);
    g.build(r, types[10], { x: -23, z: -12 }).level = 6;
    r.waves[0].remaining = 0;
    r.waves[0].queue.length = 0;
    g.step(r, 1 / 30);
    assert.equal(r.hp, hp);
  }
});
test("old upgrades become permanent stars", () => {
  const p = g.readProfile({ ranks: { fern: 2 } });
  assert.equal(p.stars.fern, 2);
  assert.ok(!("ranks" in p));
});
test("legacy wallets migrate once and keep unlocks", () => {
  const p = g.readProfile({ amber: 87, owned: [0, 1, 2, 4] });
  assert.equal(p.coins, 87);
  assert.equal(p.diamonds, 0);
  assert.ok(!("amber" in p));
  assert.ok(p.owned.includes(4));
  assert.equal(g.readProfile({ ...p, coins: 0, amber: 87 }).coins, 0);
});
test("buying stars spends diamonds only on affordable upgrades of owned towers", () => {
  const p = g.fresh();
  p.coins = 99;
  assert.equal(g.addStar(p, types[0]), false);
  p.diamonds = 50;
  assert.equal(g.addStar(p, types[3]), false);
  for (let i = 1; i <= 3; i++) {
    assert.ok(g.addStar(p, types[0]));
    assert.equal(p.stars[types[0].id], i);
  }
  assert.equal(g.addStar(p, types[0]), false);
  assert.equal(p.diamonds, 31);
  assert.equal(p.coins, 99);
});
test("stars affect damage and support independently of run upgrades", () => {
  const setup = (i) => {
    const t = types[i],
      r = g.run(g.difficulties[0], { [t.id]: 2 });
    g.build(r, t, { x: -33, z: -17 });
    g.begin(r);
    return r;
  };
  const r = setup(0);
  for (let n = 0; n < 24; n++) g.step(r, 1 / 60);
  assert.ok(Math.abs(r.bugs[0].max - r.bugs[0].hp - 10) < 1e-6);
  const bell = setup(8);
  for (let n = 0; n < 60 && !(bell.bugs[0]?.root > 0); n++)
    g.step(bell, 1 / 60);
  assert.ok(Math.abs(bell.bugs[0].root + 1 / 60 - 1.875) < 1e-6);
  const cup = setup(9),
    initial = cup.cash;
  cup.waves[0].remaining = 0;
  cup.waves[0].queue = [];
  g.step(cup, 1 / 60);
  assert.equal(cup.cash - initial, 55 + 50);
  const drum = setup(10);
  const sprout = g.build(drum, types[0], { x: -30, z: -17 });
  sprout.cd = 1;
  g.step(drum, 0.1);
  assert.ok(Math.abs(sprout.cd - 0.875) < 1e-6);
});

function meadowTerrain() {
  const terrain = new Terrain(true);
  meadow((...args) => {
    terrain.place(...args);
    return { scale: {} };
  });
  return terrain;
}
test("curved path, ponds and solid scenery keep their planting margins", () => {
  const r = g.run(g.difficulties[0]);
  r.terrain = meadowTerrain();
  for (const p of g.trail) assert.ok(!g.valid(r, p));
  for (const { x, z } of r.terrain.ponds) assert.ok(!g.valid(r, { x, z }));
  assert.ok(!g.valid(r, { x: -32, z: -22 }));
  assert.ok(g.valid(r, { x: 26, z: 8 }));
  const a = g.trail[31],
    b = g.trail[32],
    len = g.dist(a, b);
  const p = {
    x: (a.x + b.x) / 2 + (a.z - b.z) / len,
    z: (a.z + b.z) / 2 + (b.x - a.x) / len,
  };
  assert.ok(Math.abs(g.trailDistance(p) - 1) < 1e-6);
});
test("the field guide shows star and level bonuses for damage and support", () => {
  const stats = (i, level = 2, starCount = 1) =>
    Object.fromEntries(
      g
        .towerStats({ type: types[i], level, starCount })
        .map(([name, value]) => [name, Number(value.toFixed(2))]),
    );
  assert.deepEqual(stats(0), {
    Damage: 8.8,
    Range: 8.65,
    "Fires every": 0.4,
  });
  assert.equal(stats(5)["Poison / sec"], 13.64);
  assert.equal(stats(8, 3, 2)["Hold time"], 2.75);
  assert.deepEqual(stats(9, 3, 3), { "Spores / wave": 174 });
  assert.equal(stats(10, 3, 2)["Attack speed"], 37.5);
  for (const type of types) {
    for (const level of [1, 2, 3]) {
      const rows = g.towerStats({ type, level, starCount: 0 });
      for (const [label, , unit] of rows) {
        assert.notEqual(unit, "m");
        if (label === "Fires every") assert.equal(unit, "s");
      }
      assert.ok(
        rows.length &&
          rows.every(([, value]) => value > 0 && Number.isFinite(value)),
      );
    }
  }
});
test("all 40 paths lock per tower, spend spores once and end at six", () => {
  for (const type of types)
    for (const path of ["A", "B"]) {
      const r = g.run(g.difficulties[0]);
      r.cash = 10000;
      const tower = g.build(r, type, { x: -25, z: -12 });
      assert.equal(g.upgrade(r, tower, path), false);
      for (let level = 1; level < 6; level++) {
        const cost = g.upgradeCost(tower),
          cash = r.cash;
        if (level === 3) {
          assert.equal(g.upgrade(r, tower), false);
          assert.equal(g.upgrade(r, tower, "bad"), false);
        }
        if (level > 3)
          assert.equal(g.upgrade(r, tower, path === "A" ? "B" : "A"), false);
        assert.ok(g.upgrade(r, tower, level === 3 ? path : undefined));
        assert.equal(r.cash, cash - cost);
        assert.equal(tower.spent, 10000 - r.cash);
        assert.equal(tower.level, level + 1);
        assert.ok(
          g.towerStats(tower).every(([, number]) => Number.isFinite(number)),
        );
      }
      assert.equal(tower.path, path);
      assert.equal(g.upgrade(r, tower), false);
      assert.equal(tower.level, 6);
    }
});
test("stacked Deep Roots cannot hold a wave indefinitely", () => {
  const r = g.run(g.difficulties[0], { dew_bell: 3 });
  r.cash = 10000;
  for (const x of [-29, -25]) {
    const bell = g.build(r, types[8], { x, z: -11 });
    while (bell.level < 6)
      assert.ok(g.upgrade(r, bell, bell.level === 3 ? "B" : undefined));
  }
  g.begin(r);
  for (let n = 0; !r.cleared && n < 60 * 200; n++) g.step(r, 1 / 60);
  assert.equal(r.wave, 2);
  assert.equal(r.hp, 70);
});

test("Queen Guard prefers bosses and Obsidian prefers armored beetles", () => {
  for (const [index, priority] of [
    [4, 2],
    [6, 1],
  ]) {
    const r = g.run(g.difficulties[0]);
    r.cash = 10000;
    const tower = g.build(r, types[index], { x: -29, z: -11 });
    Object.assign(tower, { level: 6, path: "B", cd: 3 });
    g.begin(r);
    r.waves[0].queue = [0, 1, 2];
    for (let k = 0; k < 3; k++) {
      r.waves[0].timer = 0;
      g.step(r, 0.01);
    }
    tower.cd = 0;
    g.step(r, 0.01);
    assert.equal(tower.last.k, priority);
  }
});
test("Queen Guard and Wild Bramble reward only beetles and bosses", () => {
  const r = g.run(g.difficulties[0], {}, g.maps[3]);
  r.cash = 10000;
  const spot = { x: 50, z: -34 },
    wide = (i) => ({ ...types[i], range: 500 });
  const hive = g.build(r, wide(4), spot);
  Object.assign(hive, { level: 6, path: "B", cd: 9 });
  g.begin(r);
  const w = r.waves[0];
  w.queue = [3, 0, 1];
  for (let n = 0; n < 3; n++) {
    w.timer = 0;
    g.step(r, 0.001);
  }
  // The beetle spawned last, so the spider and ant are nearer the exit.
  assert.deepEqual(
    r.bugs.map((b) => b.k),
    [3, 0, 1],
  );
  hive.cd = 0;
  g.step(r, 0.001);
  assert.equal(hive.last.k, 1);
  const bugs = [...r.bugs],
    hits = {};
  for (const k of [0, 3]) {
    r.flights = [];
    const b = bugs.find((b) => b.k === k);
    Object.assign(b, { hp: b.max, pending: 0 });
    r.bugs = [b];
    hive.cd = 0;
    g.step(r, 0.001);
    hits[k] = b.pending;
  }
  assert.ok(hits[0] > 0);
  assert.equal(hits[3], hits[0]);

  const paid = (k) => {
    const run = g.run(g.difficulties[0], {}, g.maps[3]);
    run.cash = 10000;
    Object.assign(g.build(run, wide(12), spot), { level: 6, path: "B" });
    g.begin(run);
    run.waves[0].queue = [k, 0];
    g.step(run, 0.001);
    Object.assign(run.bugs[0], { hp: 0 });
    const before = run.cash;
    g.step(run, 0);
    return run.cash - before;
  };
  // Spiders pay 9 and beetles 8. Only the beetle adds the elite bonus.
  assert.equal(paid(3) - paid(0), 5);
  assert.ok(paid(1) - paid(0) > 20);
});
test("roots never speed up a chilled boss, in either order", () => {
  const distance = (effects, seconds = 1) => {
    const r = g.run(g.difficulties[0]);
    g.begin(r);
    r.waves[0].queue = [2];
    g.step(r, 0);
    const b = r.bugs[0];
    for (const effect of effects) Object.assign(b, effect);
    const from = b.s;
    for (let n = 0; n < seconds * 60; n++) g.step(r, 1 / 60);
    return (b.s - from) / b.speed;
  };
  const close = (a, b) => assert.ok(Math.abs(a - b) < 0.03, a + " " + b);
  const root = { root: 9 },
    glacier = { slow: 9, chill: 0.6 },
    frost = { slow: 9, chill: 0.3 };
  close(distance([root]), 0.75);
  close(distance([glacier]), 0.625);
  close(distance([root, glacier]), 0.625);
  close(distance([glacier, root]), 0.625);
  close(distance([frost, root]), 0.75);
  // The root ends first, then the chill.
  close(distance([{ root: 1 }, { slow: 2, chill: 0.6 }], 3), 0.625 * 2 + 1);
  close(distance([{ root: 2 }, { slow: 1, chill: 0.6 }], 3), 0.625 + 0.75 + 1);
});
test("a straggler from an older wave does not block the next early call", () => {
  const r = g.run(g.difficulties[0]);
  g.begin(r);
  g.step(r, 0);
  const straggler = r.bugs[0];
  Object.assign(straggler, { speed: 0, hp: 1e9 });
  Object.assign(r.waves[0], { queue: [], remaining: 1 });
  assert.ok(g.begin(r));
  assert.equal(g.earlyBonus(r), 0);
  Object.assign(r.waves[1], { queue: [], remaining: 0 });
  g.step(r, 0);
  assert.deepEqual(
    r.waves.map((w) => w.number),
    [1],
  );
  assert.equal(g.earlyBonus(r), 1);
  const cash = r.cash;
  assert.ok(g.begin(r));
  assert.equal(r.cash, cash + 1);
  assert.equal(r.wave, 3);
  // Nothing is left to call after the last wave.
  r.wave = r.d.waves;
  assert.equal(g.earlyBonus(r), 0);
});
test("a damaged save is kept and the last good one comes back", () => {
  const disk = (start = {}) => {
    const data = new Map(Object.entries(start));
    return {
      data,
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    };
  };
  const open = (d) => g.openSave(() => d, "save", 7);
  assert.equal(open(disk()).status, "new");

  const good = JSON.stringify({ ...g.fresh(), coins: 321, medals: [0] });
  const d = disk({ save: good });
  assert.equal(open(d).status, "ok");
  assert.equal(d.data.get("save-previous"), good);
  for (const broken of [good.slice(0, 40), "[]", "null", '{"medals":4}']) {
    d.data.set("save", broken);
    const back = open(d);
    assert.equal(back.status, "restored");
    assert.equal(back.profile.coins, 321);
    assert.equal(d.data.get("save-damaged-7"), broken);
    assert.equal(d.data.get("save-previous"), good);
  }

  const alone = open(disk({ save: "{" }));
  assert.equal(alone.status, "reset");
  assert.ok(alone.writable);
  assert.deepEqual(alone.profile.medals, []);

  // With no room for the copy, the original must stay where it is.
  const full = disk({ save: "{" });
  full.setItem = () => {
    throw Error("QuotaExceededError");
  };
  assert.equal(open(full).writable, false);
  assert.equal(
    g.openSave(() => {
      throw Error("SecurityError");
    }, "save").status,
    "unavailable",
  );
  // A missing value falls back to its default and old currencies still convert.
  const old = open(disk({ save: '{"amber":87,"medals":null}' }));
  assert.equal(old.status, "old");
  assert.equal(old.profile.coins, 87);
  assert.deepEqual(old.profile.medals, []);
});
test("AZERTY is the default and a later WASD choice persists", () => {
  assert.ok(g.fresh().azerty);
  const p = g.readProfile({ azerty: false, coins: 12 });
  assert.ok(p.azerty);
  p.azerty = false;
  assert.equal(g.readProfile(p).azerty, false);
});
test("peas deal damage on landing, then wave two auto-starts without a bonus", () => {
  const r = g.run(g.difficulties[0]);
  g.build(r, types[0], { x: -33, z: -17 });
  g.begin(r);
  g.step(r, 1 / 60);
  const bug = r.bugs[0];
  assert.equal(bug.hp, bug.max);
  assert.equal(r.flights.length, 1);
  for (let j = 0; j < 24; j++) g.step(r, 1 / 60);
  assert.equal(bug.hp, bug.max - 8);
  assert.ok(r.hits.length);
  for (let j = 0; j < 6000 && r.wave === 1; j++) g.step(r, 1 / 60);
  assert.equal(r.wave, 2);
  assert.equal(r.cleared, 1);
  assert.equal(r.cash, 750 - 100 + 24 + 55);
});
test("early calls require half the wave, decline with delay, and preserve both queues and payouts", () => {
  const r = g.run({ ...g.difficulties[0], waves: 2 });
  g.build(r, types[0], { x: -33, z: -17 });
  g.build(r, types[0], { x: -30, z: -17 });
  assert.ok(g.begin(r));
  assert.equal(g.begin(r), false);
  for (let j = 0; j < 600 && r.waves[0].remaining > 3; j++) {
    assert.equal(g.earlyBonus(r), 0);
    g.step(r, 1 / 60);
  }
  assert.equal(g.earlyBonus(r), 40);
  for (let j = 0; j < 20; j++) g.step(r, 1 / 60);
  const bonus = g.earlyBonus(r);
  assert.ok(bonus > 0 && bonus < 40);
  const cash = r.cash;
  assert.ok(g.begin(r));
  assert.equal(r.cash, cash + bonus);
  assert.ok(r.waves[0].queue.length > 0);
  assert.equal(r.waves.length, 2);
  assert.equal(g.begin(r), false);
  for (let j = 0; j < 6000 && r.active; j++) g.step(r, 1 / 60);
  assert.equal(r.done, "Victory");
  assert.equal(r.cleared, 2);
  assert.equal(r.earned, 72);
  assert.equal(r.cash, 550 + 13 * 4 + 110 + bonus);
});
test("Acorn Vault caps interest, respects both wave boundaries and never stacks", () => {
  for (const [start, end, expected] of [
    [120, 400, 12],
    [700, 250, 25],
    [1500, 1800, 60],
  ]) {
    const r = g.run(g.difficulties[0]);
    for (const x of [-29, -25]) g.build(r, types[13], { x, z: -12 });
    r.cash = start;
    g.begin(r);
    r.cash = end;
    r.waves[0].remaining = 0;
    r.waves[0].queue = [];
    g.step(r, 1 / 60);
    assert.equal(r.cash, end + 55 + expected);
  }
  const r = g.run(g.difficulties[0]);
  g.begin(r);
  g.build(r, types[13], { x: -29, z: -12 });
  r.waves[0].remaining = 0;
  r.waves[0].queue = [];
  g.step(r, 1 / 60);
  assert.equal(r.cash, 750 - 240 + 55);
});
test("Berry Baskets pay once and only on nearby kills", () => {
  const r = g.run(g.difficulties[0]);
  for (const x of [-29, -25]) g.build(r, types[12], { x, z: -12 });
  g.begin(r);
  for (let i = 0; i < 80; i++) g.step(r, 1 / 60);
  const before = r.cash;
  Object.assign(r.bugs[0], { x: -27, z: -12, hp: 0 });
  Object.assign(r.bugs[1], { x: 0, z: 0, hp: 0 });
  g.step(r, 1 / 60);
  assert.equal(r.cash, before + 8 + 4);
});
test("Wind Lily extends actual targeting and Ember Rose boosts hits once", () => {
  const r = g.run(g.difficulties[0]);
  r.cash = 2500;
  const t = g.build(r, types[0], { x: -29, z: -12 });
  for (const [x, z, id] of [
    [-25, -12, 14],
    [-27, -12, 14],
    [-29, -9, 15],
    [-27, -9, 15],
  ])
    assert.ok(g.build(r, types[id], { x, z }));
  assert.equal(g.effectiveRange(r, t), 9.5);
  g.begin(r);
  t.cd = 1;
  g.step(r, 1 / 60);
  const b = r.bugs[0];
  Object.assign(b, { x: t.x + 9, z: t.z, root: 1 });
  t.cd = 0;
  g.step(r, 1 / 60);
  assert.equal(r.flights.length, 1);
  for (let n = 0; n < 23; n++) g.step(r, 1 / 60);
  assert.ok(Math.abs(b.max - b.hp - 9.2) < 1e-6);
});

test("each difficulty gives one permanent star even out of order", () => {
  let p = g.readProfile({ medals: [2, 2, "unknown"], coins: 9999 });
  assert.equal(g.campaignStars(p), 1);
  assert.equal(g.progress(p, g.maps[0]).medals, 1);
  assert.ok(g.unlocked(p, g.maps[1]));
  for (const map of g.maps)
    for (const d of g.difficulties) {
      const r = g.run(d, {}, map);
      r.done = "Defeat";
      const before = g.campaignStars(p);
      assert.equal(g.recordProgress(p, r), false);
      assert.equal(g.campaignStars(p), before);
      r.done = "Victory";
      r.cleared = d.waves;
      const repeat = map === g.maps[0] && d === g.difficulties[2];
      assert.equal(g.recordProgress(p, r), !repeat);
      p = g.readProfile(JSON.parse(JSON.stringify(p)));
      assert.equal(g.recordProgress(p, r), false);
      assert.equal(g.campaignStars(p), before + Number(!repeat));
    }
  assert.equal(g.campaignStars(p), 15);
  assert.equal(g.progress(p).percent, 33);
  for (const map of g.maps)
    for (const chapter of [1, 2])
      for (const d of g.difficulties) {
        const r = g.run(d, {}, map, chapter);
        r.done = "Victory";
        r.cleared = d.waves;
        assert.equal(g.recordProgress(p, r), true);
        assert.equal(g.recordProgress(p, r), false);
      }
  assert.equal(g.campaignStars(p), 45);
  assert.equal(g.progress(p).percent, 100);
});

test("every tower gate checks stars and purchases spend only coins", () => {
  const wins = g.difficulties.flatMap((_, d) =>
    g.maps.flatMap(map => map.chapters.map((_, c) => g.medalId(map, d, c))));
  const towers = types.slice(3).sort((a, b) => a.requiredStars - b.requiredStars);
  assert.deepEqual(towers.map(t => t.requiredStars),
    [1, 2, 3, 4, 6, 7, 9, 10, 12, 13, 15, 16, 18, 20, 22, 24, 25]);
  for (const [i, t] of towers.entries()) {
    assert.ok(t.price > (towers[i - 1]?.price ?? 0));
    const n = t.requiredStars;
    const p = g.readProfile({ medals: wins.slice(0, n - 1), coins: t.price });
    assert.equal(g.buy(p, t), false);
    p.medals.push(wins[n - 1]);
    assert.ok(g.buy(p, t));
    assert.equal(p.coins, 0);
    assert.equal(g.campaignStars(p), n);
  }
});

test("previously purchased towers remain usable below new star gates", () => {
  const p = g.readProfile({ medals: [0], owned: [0, 1, 2, 11] });
  assert.ok(g.setEquipped(p, 11, true));
  assert.equal(g.buy(p, types[11]), false);
});

test("first Easy clears fund the next map's build without replays or quests", () => {
  const p = g.fresh();
  for (const [i, map] of g.maps.entries()) {
    assert.ok(g.unlocked(p, map));
    const [, order] = buildsByMap[i][0];
    assert.ok(order.every(id => p.deck.includes(id)), map.name);
    const r = g.run(g.difficulties[0], {}, map);
    r.done = "Victory";
    r.cleared = r.d.waves;
    g.recordProgress(p, r);
    p.coins += r.payout.totalCoins;
    if (i === 0) assert.equal(g.buy(p, types[3]), false);
    if (i === 1) assert.ok(g.buy(p, types[4]));
    if (i === 2) assert.ok(g.buy(p, types[6]));
  }
  assert.equal(p.coins, 1130);
});

test("Honeycomb Hills unlocks at two medals and both routes are continuous", () => {
  const map = g.maps[2];
  assert.ok(!g.unlocked(g.readProfile({ medals: [0] }), map, false));
  assert.ok(g.unlocked(g.readProfile({ medals: [0, "creek-0"] }), map));
  assert.ok(map.routes[1].length < map.routes[0].length);
  for (const lane of map.routes) {
    assert.deepEqual(lane.trail.at(-1), map.end);
    assert.ok(lane.sections.every((s) => s.len > 0 && s.len < 3));
  }
  assert.ok(g.valid(g.run(g.difficulties[0], {}, map), map.spawn));
});

test("Fifth waves have extra health, tenth waves add a boss and the hive mixes both routes", () => {
  for (const map of g.maps) {
    const d = g.difficulties[2];
    const r = g.run(d, {}, map);
    r.wave = 4;
    g.begin(r);
    const antHp = 24 * (1 + 0.108 * 4 + 0.0035 * 16) * d.mob * map.healthScale;
    g.step(r, 1 / 30);
    assert.equal(r.bugs[0].max, Math.ceil(antHp * 1.06));
    for (let n = 1; n <= 30; n++)
      assert.equal(
        g.wave(n, d, map).filter((k) => k === 2).length,
        Number(n % 10 === 0),
      );
  }
  const r = g.run(g.difficulties[0], {}, g.maps[2]);
  r.wave = 9;
  g.begin(r);
  const expected = [...r.waves[0].queue].sort();
  for (let i = 0; i < 420; i++) g.step(r, 1 / 30);
  assert.deepEqual(r.bugs.map((b) => b.k).sort(), expected);
  assert.equal(new Set(expected).size, 4);
  for (const b of r.bugs) {
    assert.equal(b.flying, b.k === 2 || b.k === 3);
    assert.equal(b.lane, r.map.routes[Number(b.flying)]);
    assert.equal(b.lift > 0, b.flying);
  }
});

test("Peas can hit airborne wasps while ground attacks cannot", () => {
  for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 11]) {
    const r = g.run(g.difficulties[0], {}, g.maps[2]);
    r.cash = 10000;
    const t = g.build(r, types[id], { x: 5, z: -1 });
    assert.ok(t);
    g.begin(r);
    r.waves[0].queue = [3];
    g.step(r, 1 / 30);
    const b = r.bugs[0];
    b.speed = 0;
    b.start = b.s = 0;
    b.lane = g.maps[2].routes[0];
    b.section = b.lane.trail.findIndex((pt) => pt.x === 0 && pt.z === 0);
    for (let i = 0; i < 40; i++) g.step(r, 1 / 30);
    assert.equal(b.hp < b.max, types[id].targets === "both", types[id].name);
  }
});

test("A new campaign starts with only Sunny Meadows open", () => {
  const p = g.fresh();
  assert.deepEqual(g.maps.filter(map => g.unlocked(p, map)), [g.maps[0]]);
  assert.equal(g.unlocked(p, undefined), false);
  assert.equal(g.unlocked(p, g.maps[3], false), false);
  assert.equal(
    g.unlocked(
      g.readProfile({ medals: [0, "creek-0", "honey-0"] }),
      g.maps[3],
      false,
    ),
    true,
  );
  assert.equal(g.campaignStars(p), 0);
  assert.equal(p.coins, 0);
  p.coins = 9999;
  assert.equal(g.buy(p, types[3]), false);
});
test("Defeated spiders split once and the final wave waits for its brood", () => {
  const r = g.run(g.difficulties[0], {}, g.maps[3]);
  r.wave = 9;
  g.begin(r);
  const w = r.waves[0];
  const babies = w.queue.filter((k) => k === 3).length * 2 + 6;
  assert.equal(w.total, w.queue.length + babies);
  for (let i = 0; i < 420; i++) g.step(r, 1 / 30);
  assert.equal(w.queue.length, 0);
  for (const bug of r.bugs) bug.hp = 0;
  g.step(r, 1 / 30);
  assert.equal(r.bugs.length, babies);
  assert.equal(w.remaining, babies);
  assert.ok(!r.done);
  for (const b of r.bugs) {
    assert.ok(b.small && b.wave === w && Number.isFinite(b.x + b.z));
    b.hp = 0;
  }
  g.step(r, 1 / 30);
  assert.equal(r.done, "Victory");
  assert.equal(r.bugs.length, 0);
});
test("An escaped spider counts once without spawning extra enemies", () => {
  const r = g.run(g.difficulties[0], {}, g.maps[3]);
  g.begin(r);
  for (let i = 0; i < 190; i++) g.step(r, 1 / 30);
  for (const b of r.bugs) {
    if (b.k === 3) b.s = b.lane.length;
    else b.hp = 0;
  }
  g.step(r, 1 / 30);
  assert.equal(r.hp, 88);
  assert.equal(r.cleared, 1);
  assert.equal(r.wave, 2);
});

test("Picnic rushes pair Raiders and jam accelerates only the ants", () => {
  const map = g.maps[4];
  assert.equal(
    g.wave(5, g.difficulties[0], map).filter((k) => k === 3).length,
    4,
  );
  const r = g.run(g.difficulties[0], {}, map);
  r.wave = 9;
  g.begin(r);
  for (let i = 0; i < 440; i++) g.step(r, 1 / 30);
  assert.equal(new Set(r.bugs.map((b) => b.k)).size, 4);
  for (const b of r.bugs)
    Object.assign(b, { x: -4, z: 2, s: 0, start: 0, section: 0 });
  g.step(r, 1 / 30);
  for (const b of r.bugs)
    assert.ok(Math.abs(b.s - (b.speed * (b.k === 1 ? 1 : 1.5)) / 30) < 1e-6);
});

test("Enemies keep their normal speed across undefended stretches on every map", () => {
  for (const map of g.maps) {
    const r = g.run(g.difficulties[0], {}, map);
    g.begin(r);
    for (let i = 0; i < 600 && !(r.bugs[0]?.s >= 10); i++) g.step(r, 1 / 60);
    const bug = r.bugs[0];
    assert.ok(bug.s >= 10);
    for (let frame = 0; frame < 60; frame++) {
      const expected = bug.speed * (g.inJam(bug, map) ? 1.5 : 1);
      const before = bug.s;
      g.step(r, 1 / 60);
      assert.ok(Math.abs(bug.s - before - expected / 60) < 1e-6, map.name);
    }
  }
});

test("enemy catalog lists first encounters in campaign order including the first brood", () => {
  const catalog = g.enemyCatalog();
  const names = new Set(g.maps.flatMap((map) => map.enemies));
  names.add("Spiderling");
  assert.equal(catalog.length, names.size);
  assert.deepEqual(new Set(catalog.map((e) => e.name)), names);
  for (const e of catalog) {
    const source = e.small ? "Dusk Spider" : e.name;
    const intro = g.maps.find((map) => map.enemies.includes(source));
    assert.equal(e.map, intro);
    const d = g.difficulties[0];
    const k = intro.enemies.indexOf(source);
    const n = Array.from({ length: d.waves }, (_, i) => i + 1).find((i) =>
      g.wave(i, d, intro).includes(k),
    );
    assert.equal(e.wave, n);
    const stats = g.enemyStats(intro, d, n, k);
    assert.equal(e.max, e.small ? Math.ceil(stats.max * 0.21) : stats.max);
    assert.equal(e.armor, stats.armor);
    assert.ok(e.speed > 0 && e.damage > 0 && e.reward > 0);
  }
});

test("every star grants one tower, skin, decoration or Endless", () => {
  const rewards = [
    ...types.slice(3).map(t => t.requiredStars),
    ...types.map(t => t.skinStars),
    ...Object.keys(g.decorations).map(Number),
    g.endlessStars,
  ];
  assert.deepEqual(rewards.sort((a,b) => a-b), Array.from({length:g.maxStars()}, (_,i) => i+1));
  assert.ok(types.every(t => t.skinStars > t.requiredStars));
  assert.equal(types.reduce((sum,t) => sum + t.price, 0), 28195);
});

test("Endless continues past wave 30 and banks separate records", () => {
  const p = g.fresh(), r = g.run(g.endless, {}, g.maps[1], 2);
  r.cleared = r.wave = 29;
  g.begin(r);
  Object.assign(r.waves[0], {queue:[], remaining:0});
  g.step(r, .01);
  assert.equal(r.wave,31);
  assert.equal(r.diamonds,1);
  assert.equal(r.earned,16);
  assert.equal(g.recordProgress(p,r),false);
  r.cleared = 1;
  g.recordProgress(p,r);
  assert.equal(p.endlessBest[g.endlessKey(r.map,2)],30);
  assert.deepEqual(g.progress(p),g.progress(g.fresh()));
});

function canopyRun() {
  const r = g.run(g.difficulties[0]);
  r.cash = 20000;
  g.begin(r);
  g.step(r,.01);
  Object.assign(r.bugs[0],{speed:0, hp:5000, max:5000});
  r.waves[0].timer = 60;
  return r;
}

test("orchids copy a real attacker from their own position and stop on sale", () => {
  const r = canopyRun();
  const orchid = g.build(r,types[16],{x:-33,z:-17});
  const other = g.build(r,types[16],{x:-30,z:-17});
  assert.equal(g.mirrorSource(r,orchid),null);
  const pea = g.build(r,types[0],{x:-33,z:-20});
  pea.cd = 5;
  g.step(r,.01);
  assert.equal(orchid.source,pea);
  assert.equal(other.source,pea);
  assert.ok(r.flights.some(s => s.i===0 && s.x===orchid.x && s.z===orchid.z));
  r.towers.pop();
  g.step(r,.01);
  assert.equal(orchid.source,null);
});

test("oak counts different attackers once and overlapping oaks do not double it", () => {
  const r = canopyRun();
  const oak = g.build(r,types[18],{x:-33,z:-17});
  const pea = g.build(r,types[0],{x:-30,z:-17});
  g.build(r,types[0],{x:-27,z:-17});
  assert.equal(g.oakBonus(r,oak),.08);
  g.build(r,types[1],{x:-33,z:-20});
  g.build(r,types[18],{x:-30,z:-20});
  g.step(r,.01);
  assert.equal(pea.aura.boost,.16);
});

test("Eclipse marks amplify subsequent hits from other towers and expire", () => {
  const r = canopyRun(), target = r.bugs[0];
  const bloom = g.build(r,types[19],{x:-33,z:-17});
  g.step(r,.01);
  bloom.cd=10;
  g.step(r,.55);
  assert.equal(target.hp,4945);
  assert.equal(target.mark,.25);
  const pea = g.build(r,types[0],{x:-30,z:-17});
  g.step(r,.01);
  pea.cd=10;
  g.step(r,.55);
  assert.equal(target.hp,4935);
  for (let i=0;i<240;i++) g.step(r,1/60);
  assert.ok(target.markTime<=0);
});

test("Spore Cannon blasts nearby ground enemies and spares flyers", () => {
  const r = canopyRun(), target = r.bugs[0];
  r.bugs.push({...target}, {...target, flying:true});
  const cannon = g.build(r,types[17],{x:-25,z:-12});
  assert.ok(cannon);
  g.step(r,.01);
  g.step(r,.55);
  assert.deepEqual(r.bugs.map(b => b.hp),[4790,4790,5000]);
});
