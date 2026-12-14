import { picnic } from "./picnic.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Terrain, resetJump, jump, move } from "./movement.js";
import { village } from "./forest.js";
import {
  buttons,
  springs,
  sites,
  entrance,
  circles,
  inFront,
  plaza,
} from "./hub.js";

function player(x = 0, z = 0) {
  const p = { x, z };
  resetJump(p);
  return p;
}
function frames(p, world, count, vx = 0, vz = 0) {
  for (let i = 0; i < count; i++) move(p, world, 1 / 60, vx, vz);
}
function level(paving = [], scenery = []) {
  let seed = 72;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const world = new Terrain();
  village((...args) => {
    if (args[0] === "Paving") paving.push({ x: args[1], z: args[2] });
    else scenery.push(args);
    world.place(...args);
    return { scale: {} };
  }, rand);
  return world;
}
test("tap for a small jump, hold to reach high props, no horizontal drift", () => {
  const world = new Terrain();
  const peak = (hold) => {
    const p = player();
    jump(p);
    p.jumping = hold;
    let height = 0;
    for (let i = 0; i < 75; i++) {
      move(p, world, 1 / 60, 0, 0);
      height = Math.max(height, p.y);
    }
    assert.equal(p.x, 0);
    assert.equal(p.y, 0);
    assert.ok(p.grounded);
    return height;
  };
  assert.ok(peak(false) < 1.3);
  assert.ok(peak(true) > 2.5);
});
for (const [prop, top] of [
  ["Rock", 0.62],
  ["Nut", 1.81],
  ["Toadstool", 0.77],
  ["Shrub", 1.05],
  ["Fence", 0.986],
]) {
  test("stop, land, jump again and step off " + prop, () => {
    const world = new Terrain();
    world.place(prop, 0, 0);
    const p = player(0, 2);
    frames(p, world, 30, 0, -8);
    assert.ok(p.z > 0.3);
    const stopped = p.z;
    frames(p, world, 8);
    assert.equal(p.z, stopped);
    jump(p);
    frames(p, world, 18);
    frames(p, world, 12, 0, -5 * p.z);
    frames(p, world, 40);
    assert.ok(p.grounded);
    assert.equal(p.y, top);
    jump(p);
    frames(p, world, 7);
    assert.ok(p.y > top);
    frames(p, world, 55);
    assert.equal(p.y, top);
    frames(p, world, 45, 0, -5);
    assert.equal(p.y, 0);
  });
}
test("brief grace after stepping off and buffered jumps before landing", () => {
  const w = new Terrain();
  w.place("Rock", 0, 0);
  const p = player(0, 0.82);
  p.y = 0.62;
  frames(p, w, 3, 0, 5);
  assert.ok(!p.grounded);
  jump(p);
  frames(p, w, 1);
  assert.ok(p.vy > 0);
  const q = player(4, 4);
  q.y = 0.4;
  q.vy = -6;
  q.grounded = false;
  q.grace = 0;
  jump(q);
  frames(q, w, 6);
  assert.ok(q.vy > 0);
});
test("actual village placements leave buttons, spawn and shop entrances clear", () => {
  const w = level();
  for (const a of [...sites, ...buttons, ...springs, entrance]) {
    const p = player(a.x, a.z);
    frames(p, w, 10);
    assert.ok(Math.hypot(p.x - a.x, p.z - a.z) < 0.1, JSON.stringify({ a, p }));
  }
});
test("village flowers clear the full width of the tree crowns", () => {
  const scenery = [];
  level([], scenery);
  const trees = scenery.filter(
    ([name]) => name === "Tree" || name === "GreatOak",
  );
  const flowers = scenery.filter(([name]) =>
    ["GiantSun", "Daisy", "Cosmos", "Aster", "Buttercup"].includes(name),
  );
  assert.ok(trees.length && flowers.length);
  for (const [flower, x, z, size] of flowers) {
    const petals = size * (flower === "GiantSun" ? 3.65 : 0.95);
    for (const [tree, a, b, scale] of trees) {
      const crown = scale * (tree === "Tree" ? 4.65 : 19.3);
      assert.ok(
        Math.hypot(x - a, z - b) > crown + petals,
        `${flower} at ${x},${z} overlaps ${tree} at ${a},${b}`,
      );
    }
  }
});
test("village roads and the terracotta tunnel stay walkable", () => {
  const paving = [];
  const w = level(paving);
  for (const point of paving) {
    const p = player(point.x, point.z);
    frames(p, w, 2);
    assert.ok(
      Math.hypot(p.x - point.x, p.z - point.z) < 0.001,
      JSON.stringify(point),
    );
  }
  const p = player(46, 12);
  frames(p, w, 288, 0, -5);
  assert.ok(Math.abs(p.z + 12) < 0.001);
});
test("the entrance looks straight at Play without an arch in the camera lane", () => {
  const scenery = [];
  level([], scenery);
  const gate = sites.find((site) => site.id === "map");
  assert.equal(gate.x, entrance.x);
  assert.ok(gate.z < entrance.z);
  for (const [model, x, z] of scenery) {
    if (model === "RootArch" && z > gate.z)
      assert.ok(Math.abs(x - entrance.x) > gate.radius);
  }
});
test("the market faces inward and every counter is reachable from the entrance and guide", () => {
  const w = level();
  for (const [i, site] of sites.entries()) {
    const center = inFront(site, plaza.radius);
    assert.ok(Math.hypot(center.x - plaza.x, center.z - plaza.z) < 0.001);
    const target = circles[i];
    for (const origin of [entrance, inFront(site, 2.9)]) {
      const p = player(origin.x, origin.z);
      const dx = target.x - p.x,
        dz = target.z - p.z;
      const speed = 5 / Math.hypot(dx, dz);
      let first;
      for (let frame = 0; frame < 360 && !first; frame++) {
        move(p, w, 1 / 60, dx * speed, dz * speed);
        first = circles.find(
          (c) => Math.hypot(p.x - c.x, p.z - c.z) <= c.radius,
        );
      }
      assert.equal(first?.id, site.id);
    }
  }
});
test("walk into the right-hand village fence, then jump on the rail", () => {
  const w = level();
  const p = player(28, 14.11);
  frames(p, w, 30, 0, -4.7);
  assert.ok(p.z > 12 && p.z < 12.6);
  jump(p);
  frames(p, w, 14);
  frames(p, w, 6, 0, -4.5);
  frames(p, w, 42);
  assert.ok(p.grounded && p.y > 1 && p.y < 1.1);
});
import { meadow } from "./meadow.js";

test("Sunny Meadows has a clear run from spawn to the first bend", () => {
  const terrain = new Terrain(true);
  meadow((...args) => {
    terrain.place(...args);
    return { scale: {} };
  });
  const p = player(-27, -3);
  frames(p, terrain, 132, 0, -5);
  assert.ok(Math.abs(p.z + 14) < 0.001);
  assert.equal(p.x, -27);
  assert.equal(p.y, 0);
  frames(p, terrain, 120, -5, 0);
  assert.ok(p.x >= -36 && p.x < -34);
});
import { turnTowards } from "./movement.js";
test("facing eases through reversals and takes the short way across the angle seam", () => {
  for (const fps of [15, 30, 60, 144]) {
    let facing = -Math.PI / 2;
    for (let i = 0; i < fps * 0.4; i++) {
      const next = turnTowards(facing, Math.PI / 2, 1 / fps);
      assert.ok(Math.abs(next - facing) <= 16 / fps + 0.00001);
      facing = next;
    }
    assert.ok(Math.abs(facing - Math.PI / 2) < 0.02);
  }
  assert.ok(
    turnTowards(Math.PI - 0.01, -Math.PI + 0.01, 1 / 60) > Math.PI - 0.01,
  );
});
import { creek } from "./creek.js";
import { maps, riverX } from "./game.js";
test("Pebble Creek spawn and both bridge crossings stay clear", () => {
  const w = new Terrain(true);
  w.bounds = maps[1].bounds;
  creek((...args) => {
    w.place(...args);
    return { scale: {} };
  });
  const { x, z } = maps[1].spawn;
  const start = player(x, z);
  frames(start, w, 10);
  assert.equal(start.x, x);
  assert.equal(start.z, z);
  for (const offset of [-13, 13]) {
    const p = player(riverX(offset) - 19, offset);
    frames(p, w, 456, 5);
    assert.ok(Math.abs(p.x - riverX(offset) - 19) < 0.01, JSON.stringify(p));
    assert.equal(p.y, 0);
  }
});

test("Picnic can tunnel stays open and both sandwich climbs work", () => {
  const world = new Terrain(true);
  world.bounds = maps[4].bounds;
  picnic((...args) => {
    world.place(...args);
    return { scale: {} };
  });
  const walker = player(0, -12);
  frames(walker, world, 120, 0, 4.7);
  assert.ok(walker.z > -3);
  assert.ok(!world.canPlant({ x: -4, z: 2 }));
  for (const [x, z, sign] of [
    [-21, -26, 1],
    [27, 25, -1],
  ]) {
    const p = player(x + sign * 8, z + sign * 11.5);
    for (let [u, v] of [
      [8, 7.8],
      [12.4, 5.4],
      [11.8, 0.72],
      [7.5, -1.1],
      [3.3, 0],
    ]) {
      jump(p);
      for (let i = 0; i < 60; i++) {
        let dx = x + sign * u - p.x,
          dz = z + sign * v - p.z,
          f = Math.min(60, 8 / (Math.hypot(dx, dz) || 1));
        move(p, world, 1 / 60, dx * f, dz * f);
      }
    }
    assert.equal(p.y, 5.71);
    assert.ok(p.grounded);
  }
});
