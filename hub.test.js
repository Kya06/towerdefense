import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh } from "./game.js";
import { buttons, claim, refresh, quests, dress, springs, questCountdown } from "./hub.js";

test("quest countdown rolls over at local midnight", () => {
  assert.equal(questCountdown(new Date(2026, 11, 12, 21, 54, 57)), "02:05:03");
  assert.equal(questCountdown(new Date(2026, 11, 12, 23, 59, 59, 999)), "00:00:01");
  assert.equal(questCountdown(new Date(2026, 11, 13)), "24:00:00");
});

test("three daily tasks pay only once and roll over at local midnight", () => {
  const p = fresh();
  const today = new Date(2026, 11, 12, 23, 59);
  assert.equal(refresh(p, today), true);
  assert.equal(claim(p, 0), false);
  p.daily.buttons = buttons.map((_, i) => i);
  p.daily.waves = 3;
  p.daily.upgrades = 3;
  assert.equal(refresh(p, today), false);
  for (let i = 0; i < 3; i++) {
    assert.equal(claim(p, i), true);
    assert.equal(claim(p, i), false);
  }
  assert.equal(p.coins, 60);
  assert.equal(p.diamonds, 3);
  assert.equal(refresh(p, new Date(2026, 11, 13, 0, 0)), true);
  assert.deepEqual(p.daily.claimed, []);
  assert.deepEqual(p.daily.buttons, []);
  assert.equal(p.coins, 60);
  assert.equal(quests(p.daily)[2][0], "Gentle gardener");
  assert.equal(claim(p, 2), false);
  p.daily.fern = 5;
  assert.equal(claim(p, 2), true);
  assert.equal(p.coins, 85);
});
test("unlocked hats and trails can be equipped for free across daily resets", () => {
  const p = fresh();
  refresh(p, new Date(2026, 11, 12));
  assert.equal(dress(p, "hats", 3), false);
  p.coins = 85;
  assert.equal(dress(p, "hats", 3), true);
  assert.equal(dress(p, "trails", 1), true);
  assert.equal(p.coins, 0);
  refresh(p, new Date(2026, 11, 13));
  assert.equal(dress(p, "hats", 0), true);
  assert.equal(dress(p, "hats", 3), true);
  assert.equal(p.hats, "Frog");
  assert.equal(p.trails, "#ffb32f");
  assert.equal(p.coins, 0);
});
test("every airborne button has a spring underneath it", () => {
  for (const a of buttons.filter((b) => b.high))
    assert.ok(springs.some((s) => s.x === a.x && s.z === a.z));
});
