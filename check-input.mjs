// Keyboard focus, touch casting, stragglers and damaged saves in a real browser.
import { build } from "vite";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
await build({
  logLevel: "warn",
  build: { outDir: "dist/input-test" },
  plugins: [
    {
      name: "input-check",
      enforce: "pre",
      transform(src, id) {
        if (id.endsWith("/main.js"))
          return (
            src +
            "\nwindow.test = { game, types, action, towerMenu, start: () => start(game.difficulties[0]), get r() { return r; }, get p() { return p; }, get mode() { return mode; }, get pointer() { return pointer; }, get firing() { return firing; } };"
          );
      },
    },
  ],
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const url = pathToFileURL("dist/input-test/index.html").href;
const failed = [];
async function check(name, body) {
  try {
    await body();
    console.log("ok   " + name);
  } catch (e) {
    failed.push(name);
    console.log("FAIL " + name + "\n     " + e.message.split("\n").slice(0, 6).join("\n     "));
  }
}
async function open(options, save) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  if (save)
    await page.addInitScript((entries) => {
      if (sessionStorage.seeded) return;
      sessionStorage.seeded = 1;
      Object.assign(localStorage, entries);
    }, save);
  await page.goto(url);
  await page.locator(".brand").waitFor({ timeout: 60000 });
  return page;
}
const focus = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return (el.closest("#hud, #towerPanel, #overlay")?.id ?? "none") + " " + (el.dataset.action ?? el.className);
  });
const level = async (page) => {
  await page.evaluate(() => test.start());
  await page.locator("#waves").waitFor();
};
const plant = (page, cash) =>
  page.evaluate((cash) => {
    const { r, p, game, types } = test;
    r.towers = [];
    r.cash = 10000;
    let tower;
    for (let a = 0; !tower && a < 60; a++)
      tower = game.build(r, types[0], { x: p.x + Math.sin(a) * (2 + a / 9), z: p.z + Math.cos(a) * (2 + a / 9) });
    r.cash = cash;
    test.towerMenu(tower);
    document.querySelector("#towerPanel .grow").focus();
  }, cash);
const state = (page) =>
  page.evaluate(() => ({ level: test.r.towers[0]?.level, wave: test.r.wave, mode: test.mode, cash: test.r.cash, done: test.r.done }));
try {
  const page = await open({ viewport: { width: 1366, height: 768 } });
  await check("Settings keeps Tab inside and gives focus back", async () => {
    await page.locator('#hud [data-action="pause"]').focus();
    await page.keyboard.press("Enter");
    for (let n = 0; n < 9; n++) {
      await page.keyboard.press("Tab");
      assert.doesNotMatch(await focus(page), /^hud/);
    }
    await page.locator('#overlay [data-action="sound"]').focus();
    await page.keyboard.press("Enter");
    assert.equal(await focus(page), "overlay sound");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Escape");
    assert.equal(await focus(page), "hud pause");
  });
  await check("Shop keeps Tab inside", async () => {
    await page.evaluate(() => test.action("shop"));
    for (let n = 0; n < 4; n++) {
      await page.keyboard.press("Shift+Tab");
      assert.doesNotMatch(await focus(page), /^hud/);
    }
    await page.keyboard.press("Escape");
  });
  await check("Sliding off a pressed slot does not bring its tip back", async () => {
    const tip = page.locator("#towerTip");
    await page.locator('[data-action="slot:1"]').hover();
    assert.ok(await tip.isVisible());
    await page.mouse.down();
    await page.mouse.move(700, 300);
    await page.mouse.up();
    await page.keyboard.press("m");
    await page.keyboard.press("Escape");
    assert.ok(await tip.isHidden());
    await page.locator('[data-action="slot:1"]').focus();
    assert.ok(await tip.isVisible());
    await page.evaluate(() => document.activeElement.blur());
    assert.ok(await tip.isHidden());
  });
  await check("Repeated Enter upgrades without starting wave 1", async () => {
    await level(page);
    await plant(page, 230);
    await page.keyboard.press("Enter");
    assert.equal(await focus(page), "towerPanel upgrade");
    for (let n = 0; n < 4; n++) await page.keyboard.press("Enter");
    const s = await state(page);
    assert.equal(s.wave, 0);
    assert.equal(s.level, 3);
    assert.equal(await page.locator("#towerPanel .grow").getAttribute("aria-disabled"), "true");
    assert.match(await focus(page), /^towerPanel/);
  });
  await page.screenshot({ path: "dist/input-locked.png" });
  await check("Holding Enter buys one upgrade", async () => {
    await plant(page, 9000);
    await page.keyboard.down("Enter");
    for (let n = 0; n < 5; n++) await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
    assert.equal((await state(page)).level, 2);
  });
  await check("Selling with Enter twice does not start the wave", async () => {
    await plant(page, 0);
    await page.locator('#towerPanel [data-action="sell"]').focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    const s = await state(page);
    assert.equal(s.wave, 0);
    await page.keyboard.press("Escape");
  });
  await check("Repeated Enter at the halfway mark does not call a wave", async () => {
    await level(page);
    await page.evaluate(() => {
      test.action("wave");
      Object.assign(test.r.waves[0], { remaining: 3, timer: 1e9 });
    });
    await page.locator("#waves .rush").waitFor();
    await plant(page, 80);
    for (let n = 0; n < 4; n++) await page.keyboard.press("Enter");
    const s = await state(page);
    assert.equal(s.level, 2);
    assert.equal(s.wave, 1);
    await page.keyboard.press("Escape");
  });
  await check("A straggler names its wave and allows an early call", async () => {
    await level(page);
    await page.evaluate(() => {
      test.action("wave");
      Object.assign(test.r.waves[0], { remaining: 1, timer: 1e9 });
    });
    await page.evaluate(() => {
      test.action("wave");
      Object.assign(test.r.waves[1], { queue: [], remaining: 0 });
    });
    await page.waitForFunction(() => test.r.waves.length === 1);
    await page.waitForTimeout(200);
    await page.screenshot({ path: "dist/input-straggler.png" });
    assert.match(await page.locator("#progress").innerText(), /Wave 1 remains/);
    await page.locator("#waves .rush").click();
    assert.equal((await state(page)).wave, 3);
  });
  await check("Defeat keeps focus on the results", async () => {
    await page.evaluate(() => (test.r.hp = 0));
    await page.waitForFunction(() => test.mode === "result");
    await page.screenshot({ path: "dist/input-result.png" });
    for (let n = 0; n < 6; n++) {
      await page.keyboard.press("Tab");
      assert.doesNotMatch(await focus(page), /^hud/);
    }
    await page.evaluate(() => test.action("pause"));
    await page.keyboard.press("Escape");
    assert.equal((await state(page)).mode, "result");
    await page.locator('#overlay [data-action="retry"]').focus();
    await page.keyboard.press("Enter");
    const s = await state(page);
    assert.equal(s.mode, "");
    assert.equal(s.done, "");
  });
  await check("Mouse hold still casts and release stops", async () => {
    await page.evaluate(() => test.action("wave"));
    await page.mouse.move(700, 450);
    await page.mouse.down();
    assert.notEqual(await page.evaluate(() => test.firing), null);
    await page.mouse.up();
    assert.equal(await page.evaluate(() => test.firing), null);
  });
  await check("No page errors on desktop", () => assert.deepEqual(page.errors, []));
  await page.context().close();

  const phone = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await check("Jump while casting keeps the cast and its aim", async () => {
    await level(phone);
    await phone.evaluate(() => test.action("wave"));
    const cdp = await phone.context().newCDPSession(phone);
    const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
    const box = await phone.locator(".hop").boundingBox();
    const aim = { x: 200, y: 430, id: 1 },
      jump = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 2 };
    await touch("touchStart", [aim]);
    await phone.waitForTimeout(350);
    const firing = await phone.evaluate(() => test.firing);
    assert.notEqual(firing, null);
    await touch("touchStart", [aim, jump]);
    await phone.waitForTimeout(60);
    assert.ok(await phone.evaluate(() => test.p.y > 0 || test.p.vy > 0), "jumped");
    await touch("touchMove", [aim, { ...jump, x: jump.x + 4 }]);
    await touch("touchEnd", [jump]); // Lists the finger that lifts.
    await phone.waitForTimeout(60);
    assert.equal(await phone.evaluate(() => test.firing), firing);
    assert.deepEqual(await phone.evaluate(() => test.pointer), { x: 200, y: 430 });
    await touch("touchEnd", []);
    await phone.waitForTimeout(60);
    assert.equal(await phone.evaluate(() => test.firing), null);
  });
  await check("Tapping Jump raises no error", async () => {
    await phone.locator(".hop").tap();
    await phone.waitForTimeout(100);
    assert.deepEqual(phone.errors, []);
  });
  await phone.evaluate(() => {
    const { r } = test;
    r.wave = 9;
    r.waves[0].timer = 1e9;
    Object.assign(r.waves[0], { number: 8 });
  });
  await phone.waitForTimeout(250);
  await phone.screenshot({ path: "dist/input-phone.png" });
  await phone.context().close();

  const good = JSON.stringify({ medals: [0], coins: 321, keyboardVersion: 2 });
  for (const [name, save, coins, note] of [
    ["restores the spare copy", { "sporebound-v1": good.slice(0, 20), "sporebound-v1-previous": good }, 321, /backup was restored/],
    ["starts again without a spare", { "sporebound-v1": "{oops" }, 0, /new one was started/],
  ])
    await check("Damaged save " + name, async () => {
      const p = await open({ viewport: { width: 1366, height: 768 } }, save);
      assert.match(await p.locator("#notice").innerText(), note);
      const disk = await p.evaluate(() => ({ ...localStorage }));
      assert.equal(JSON.parse(disk["sporebound-v1"]).coins, coins);
      const kept = Object.keys(disk).filter((k) => k.includes("-damaged-"));
      assert.equal(kept.length, 1);
      assert.equal(disk[kept[0]], save["sporebound-v1"]);
      await p.evaluate(() => test.action("pause"));
      assert.match(await p.locator("#overlay .muted").innerText(), note);
      await p.screenshot({ path: "dist/input-save.png" });
      await p.reload();
      await p.locator(".brand").waitFor({ timeout: 60000 });
      assert.equal(await p.locator("#notice").innerText(), "");
      assert.deepEqual(p.errors, []);
      await p.context().close();
    });
} finally {
  await browser.close();
}
if (failed.length) {
  console.log(failed.length + " failed");
  process.exitCode = 1;
}
