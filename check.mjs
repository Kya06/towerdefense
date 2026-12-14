import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  page.on("console", (e) => console.log(e.text().slice(0, 160)));
  await page.addInitScript(() => {
    window.__THREE_DEVTOOLS__ = new EventTarget();
    __THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
      if (detail.isScene) (window.scenes ??= []).push(detail);
    });
  });
  await page.goto(pathToFileURL("dist/index.html").href);
  const snap = async (name) => {
    await page.waitForTimeout(780);
    await page.screenshot({ path: "dist/" + name + ".jpg", quality: 86 });
  };
  const click = (key) =>
    page
      .locator('[data-action="' + key + '"]')
      .first()
      .click({ timeout: 5000 });
  async function checkUpgradeArrows() {
    const positions = await page
      .locator("#towerPanel .compare i svg")
      .evaluateAll((icons) =>
        icons.map((icon) => icon.getBoundingClientRect().x),
      );
    assert.ok(positions.length >= 2);
    assert.ok(Math.max(...positions) - Math.min(...positions) < 1);
  }
  async function checkContrast(selector) {
    const ratios = await page.locator(selector).evaluateAll((elements) => {
      function luminance(rgb) {
        const [r, g, b] = rgb
          .match(/\d+/g)
          .slice(0, 3)
          .map(Number)
          .map((channel) => {
            const v = channel / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
        return r * 0.2126 + g * 0.7152 + b * 0.0722;
      }
      return elements.map((el) => {
        let surface = el;
        while (getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)")
          surface = surface.parentElement;
        const a = luminance(getComputedStyle(el).color),
          b = luminance(getComputedStyle(surface).backgroundColor);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      });
    });
    assert.ok(
      ratios.length && ratios.every((ratio) => ratio >= 4.5),
      selector + " contrast " + ratios,
    );
  }
  await page.locator(".brand").waitFor();
  console.log((await page.locator("body").innerText()).slice(0, 260));
  await snap("lobby");
  assert.ok((await page.locator(".inventory").boundingBox()).x < 100);
  assert.ok((await page.locator("#questList").boundingBox()).x > 900);
  await click("toggleQuests");
  assert.ok(await page.locator("#questList").isHidden());
  await click("toggleQuests");
  assert.equal(await page.locator("#questList progress").count(), 3);
  await page.locator('[data-action="slot:2"]').hover();
  await page.locator("#towerTip").waitFor();
  assert.match(await page.locator("#towerTip").innerText(), /Frost Fern/);
  await snap("stats");
  await page.mouse.move(800, 390);
  await page.keyboard.down("q");
  await page.waitForTimeout(500);
  await page.keyboard.up("q");
  await page.keyboard.down("d");
  await page.waitForTimeout(100);
  await page.screenshot({ path: "dist/turn.jpg" });
  await page.keyboard.up("d");
  await click("guide");
  await click("home");
  await page.mouse.move(600, 411);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(600, 287);
  await page.mouse.up({ button: "right" });
  await snap("owl");
  assert.equal(await page.locator("#labels .tag:visible").count(), 0);
  await page.keyboard.press("r");
  await page.keyboard.press("j");
  assert.ok(await page.locator("#questList").isHidden());
  await click("toggleQuests");
  await snap("board");
  await click("toggleQuests");
  await click("pause");
  await snap("settings");
  assert.match(await page.locator("#overlay").innerText(), /ZQSD/);
  await click("close");
  await page.reload();
  await page.locator(".brand").waitFor();
  assert.ok(await page.locator("#questList").isHidden());
  assert.equal(await page.locator("#hud .keys").count(), 0);
  // Read the guardian transform through the Three.js devtools hook.
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame);
    let hero;
    for (const scene of scenes) scene.traverse((node) => { if (node.userData.shadow && node.isGroup) hero = node; });
    const position = () => -hero.position.x;
    const key = (type, key, code) =>
      document.dispatchEvent(
        new KeyboardEvent(type, { key, code, bubbles: true }),
      );
    const stopped = async () => {
      await frame();
      const x = position();
      await frame();
      await frame();
      if (position() !== x) throw Error("Movement continued after release");
    };
    await frame();
    const start = position();
    key("keydown", "z", "KeyW");
    key("keydown", "q", "KeyA");
    await frame();
    key("keyup", "w", "KeyW");
    const diagonal = position();
    await frame();
    if (diagonal === start || position() <= diagonal)
      throw Error("Diagonal movement failed");
    key("keyup", "a", "KeyA");
    await stopped();
    key("keydown", "z", "KeyW");
    await frame();
    key("keyup", "z", "");
    await stopped();
    const canvas = document.querySelector("canvas");
    canvas.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 830, clientY: 490 }),
    );
    await stopped();
    key("keydown", "d", "KeyD");
    key("keyup", "d", "KeyD");
    await stopped();
    key("keydown", "s", "KeyS");
    await frame();
    window.dispatchEvent(new Event("blur"));
    await stopped();
  });
  await click("guide");
  await click("home");
  await page.keyboard.down("z");
  await page.keyboard.down("q");
  await snap("stride");
  await page.locator(".shopSpread").waitFor({ timeout: 8000 });
  await page.keyboard.up("z");
  await page.keyboard.up("q");
  await click("close");
  await snap("arrival");
  assert.equal(await page.locator(".shopSpread").count(), 0);
  await page.keyboard.press("e");
  await snap("shop");
  assert.equal(await page.locator(".card.starLocked").count(), 13);
  assert.equal(
    await page.locator('[data-action="choose:11"] .starGate b').innerText(),
    "30",
  );
  assert.equal(await page.locator(".addStar").textContent(), "Rank up 3");
  assert.equal(
    await page.locator('.addStar svg[aria-label="Diamonds"]').count(),
    1,
  );
  assert.ok(await page.locator(".addStar").isDisabled());
  const shop = await page.locator(".shopSpread").elementHandle();
  const grid = await shop.$(".grid");
  const firstBounds = await grid.boundingBox();
  const image = page.locator(".specimen");
  const finalImage = await image.getAttribute("src");
  assert.equal(
    await page.locator(".card.selected img").getAttribute("src"),
    finalImage,
  );
  const forms = new Set();
  for (let level = 1; level <= 6; level++) {
    await click("previewLevel:" + level);
    forms.add(await image.getAttribute("src"));
    assert.equal(await page.locator(".shopPaths").isVisible(), level > 3);
    assert.match(
      await page.locator(".shopValues").innerText(),
      level === 1 ? /Plant cost/ : /Upgrade cost/,
    );
  }
  assert.equal(forms.size, 6);
  assert.equal(await image.getAttribute("src"), finalImage);
  const gold = await page.locator(".shopValues").innerText();
  await click("previewPath:B");
  assert.notEqual(await image.getAttribute("src"), finalImage);
  assert.notEqual(await page.locator(".shopValues").innerText(), gold);
  for (const index of [11, 0, 7, 2, 8, 12, 13, 14, 15]) {
    await click("choose:" + index);
    assert.equal(await page.locator(".shopDescription").count(), 1);
    if (index >= 12)
      assert.equal(
        await page.locator(".shopStats .towerRole").innerText(),
        index < 14 ? "Farm" : "Support",
      );
    if (index === 15) await snap("harvest-shop");
    assert.ok(await shop.evaluate((el) => el.isConnected));
    assert.deepEqual(await grid.boundingBox(), firstBounds);
    assert.equal(
      await page.locator(".card.selected").getAttribute("data-action"),
      "choose:" + index,
    );
  }
  await click("close");
  await click("guide");
  await click("visit:2");
  await page.keyboard.down("z");
  await page.locator("#questList").waitFor({ timeout: 8000 });
  await page.keyboard.up("z");
  await click("toggleQuests");
  await page.waitForTimeout(300);
  assert.ok(await page.locator("#questList").isHidden());
  await click("guide");
  await click("visit:5");
  await page.keyboard.press("e");
  await page.locator(".enemyPage").waitFor();
  await snap("enemy-catalog");
  await click("enemy:8");
  assert.match(await page.locator(".enemyPage").innerText(), /Spiderling[\s\S]*Spiderwood/);
  await page.setViewportSize({ width: 390, height: 844 });
  await click("enemy:11");
  await snap("enemy-catalog-phone");
  assert.match(await page.locator(".enemyPage").innerText(), /Ant Emperor[\s\S]*Wave 10/);
  await page.setViewportSize({ width: 1366, height: 768 });
  await click("close");
  await click("guide");
  await click("visit:1");
  await page.keyboard.down("z");
  await page.locator(".mapList").waitFor({ timeout: 8000 });
  await page.keyboard.up("z");
  assert.equal(await page.locator(".mapChoice:enabled").count(), 1);
  assert.equal(await page.locator(".mapChoice:enabled .starProgress").textContent(), "0/9");
  assert.equal(await page.locator(".trailTotals .starProgress").textContent(), "0/45");
  assert.equal(await page.locator(".mapChoice.creek small").textContent(), "1 more star");
  await snap("maps");
  for (const [width, height] of [[390, 844], [667, 320], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await snap("maps-" + width);
    const panel = await page.locator("#overlay .panel").boundingBox();
    for (const choice of await page.locator(".mapChoice").all()) {
      const box = await choice.boundingBox();
      assert.ok(box.height >= 48 && box.width >= 48);
      assert.ok(box.x >= panel.x && box.x + box.width <= panel.x + panel.width);
      assert.ok(box.y >= panel.y && box.y + box.height <= panel.y + panel.height);
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  await click("level:0");
  await click("map");
  assert.equal(await page.evaluate(() => document.activeElement.dataset.action), "level:0");
  await page.keyboard.press("Enter");
  await snap("difficulty");
  assert.equal(await page.locator(".difficulty b svg").count(), 0);
  assert.deepEqual(await page.locator(".difficulty b").allTextContents(), [
    "Easy",
    "Medium",
    "Hard",
  ]);
  assert.ok(
    await page.locator(".roster img").evaluateAll((images) =>
      images.length === 3 && images.every((image) => image.naturalWidth > 0),
    ),
  );
  await checkContrast(".difficulty b,.missionStats dt,.missionStats dd,.enemyHP,.enemyTrait");
  assert.equal(await page.locator(".missionStats dt").last().innerText(), "Starting spores");
  assert.equal(await page.locator(".enemyQuantity").count(), 0);
  assert.equal(await page.locator(".missionRewards .campaignGold").count(), 0);
  assert.equal(await page.locator(".missionStats svg").count(), 4);
  assert.equal(await page.locator(".roster .enemyTrait").count(), 3);
  assert.doesNotMatch(await page.locator(".roster").innerText(), /First wave/i);
  assert.ok(await page.locator('.heads [data-action="map"]').isVisible());
  for (const [index, coins] of [120, 240, 400].entries()) {
    await click("preview:" + index);
    assert.equal(await page.locator(".launchLevel").isDisabled(), index > 0);
    assert.ok(await page.locator('[data-action="start:' + index + '"]').isVisible());
    assert.equal(await page.locator(".launchLevel").isDisabled(), index !== 0);
    assert.equal(await page.locator(".missionStats dd").first().innerText(), String(10 * (index + 1)));
    assert.equal(await page.locator(".missionRewards .purse span").first().innerText(), String(coins));
  }
  assert.equal(await page.locator(".chapterChoice").count(), 3);
  for (const [chapter, coins] of [400, 450, 500].entries()) {
    await click("chapter:" + chapter);
    assert.equal(await page.locator(".missionInfo > :first-child").getAttribute("class"), "missionStats");
    assert.ok(await page.locator('[data-action="start:2"]').isVisible());
    assert.equal(await page.locator(".missionRewards .purse span").first().innerText(), String(coins));
  }
  await click("chapter:0");
  await click("preview:0");
  await click("removeTower:2");
  await click("pickTower");
  assert.equal(await page.locator(".towerOption").count(), 1);
  await click("addTower:2");
  assert.equal(await page.locator(".deckTower").count(), 3);
  for (const width of [1366, 580, 420, 320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(await page.locator(".difficulty").evaluateAll((cards) =>
      cards.every((card, i) => {
        const box = card.getBoundingClientRect();
        return card.offsetTop === cards[0].offsetTop &&
          (!i || box.left > cards[i - 1].getBoundingClientRect().right) &&
          box.right <= innerWidth &&
          [...card.querySelectorAll("b")].every(
            (row) => row.scrollWidth <= row.clientWidth + 1,
          );
      }),
    ));
  }
  await snap("phone-difficulty");
  await page.setViewportSize({ width: 1366, height: 768 });
  await click("start:0");
  await snap("level");
  assert.equal(
    await page
      .locator("#hud")
      .evaluate((el) => getComputedStyle(el).backgroundImage),
    "none",
  );
  await page.keyboard.press("r");
  await page.mouse.move(600, 411);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(824, 450);
  await page.mouse.up({ button: "right" });
  await snap("pond");
  await page.keyboard.press("r");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("mobile-level");
  await page.setViewportSize({ width: 1366, height: 768 });
  assert.equal(await page.locator('[data-action="view"], #hud .keys').count(), 0);
  const speed = page.locator('#hud .left [data-action="speed"]');
  for (const rate of ["1", "1.5", "2"]) {
    assert.equal(await speed.textContent(), rate + "\u00d7");
    await click("speed");
  }
  assert.equal(await speed.textContent(), "1\u00d7");
  await page.keyboard.press("r");
  await page.waitForTimeout(420);
  // Project known meadow positions through the default follow camera.
  const plantAt = async (x, z) => {
    const angle = 0.172,
      h = 2.3,
      f = 384 / Math.tan((51 * Math.PI) / 360);
    const depth = 12.3 + (-3 - z) * Math.cos(angle) + h * Math.sin(angle);
    await page.mouse.click(
      683 + (f * (x + 27)) / depth,
      384 + (f * (h * Math.cos(angle) - (-3 - z) * Math.sin(angle))) / depth,
    );
  };
  await page
    .locator("canvas")
    .dispatchEvent("keydown", { key: "&", code: "Digit1" });
  await page
    .locator("canvas")
    .dispatchEvent("keyup", { key: "&", code: "Digit1" });
  await page.locator(".slot.active").waitFor({ timeout: 3000 });
  await plantAt(-29, -11);
  await page.waitForTimeout(500);
  assert.equal(await page.locator("#cash").textContent(), "650");
  await plantAt(-29, -11);
  await page.locator("#towerPanel .grow").waitFor();
  await snap("upgrade");
  await checkUpgradeArrows();
  await checkContrast(".grow,.upgradePrice");
  const firstForm = await page
    .locator("#towerPanel img")
    .last()
    .getAttribute("src");
  await click("upgrade");
  assert.equal(
    await page.locator("#towerPanel img").first().getAttribute("src"),
    firstForm,
  );
  assert.match(await page.locator("#towerPanel").innerText(), /0\.4s/);
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("mobile-upgrade");
  await checkUpgradeArrows();
  await page.setViewportSize({ width: 1366, height: 768 });
  await click("dismiss");

  await click("slot:2");
  await plantAt(-21, -7);
  assert.equal(await page.locator("#cash").textContent(), "425");
  await click("wave");
  await plantAt(-29, -11);
  await page.locator("#towerPanel .grow").waitFor({ timeout: 4000 });
  assert.equal(await page.locator("#overlay").innerHTML(), "");
  const dots = page.locator("#dots");
  const before = await dots.innerHTML();
  await snap("live-upgrade");
  assert.notEqual(await dots.innerHTML(), before);
  await click("upgrade");
  assert.ok(await page.locator("#towerPanel .grow").isDisabled());
  await click("path:B");
  await checkContrast(".grow,.upgradePrice");
  assert.equal(await page.locator(".branch[aria-pressed=true]").count(), 1);
  await snap("fork");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("phone-fork");
  await checkUpgradeArrows();
  await page.setViewportSize({ width: 1366, height: 768 });
  await click("path:A");
  await click("upgrade");
  assert.match(await page.locator("#towerPanel").innerText(), /Goldburst/);
  assert.equal(await page.locator('[data-action="control"]').count(), 0);
  await snap("grown");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("phone-path");
  await page.setViewportSize({ width: 1366, height: 768 });

  await page.keyboard.press("Escape");
  assert.equal(await page.locator("#towerPanel").innerHTML(), "");

  await page.locator(".hitValue").first().waitFor({ timeout: 30000 });
  assert.match(await page.locator("#meters .hp span").first().innerText(), /^[1-9]\d*$/);
  await page.screenshot({ path: "dist/fight.jpg" });
  const early = page.locator(".rush:visible");
  await early.waitFor({ timeout: 30000 });
  await page.screenshot({ path: "dist/early.jpg" });
  await early.click({ timeout: 25000 });
  assert.match(
    await page.locator("#notice").innerText(),
    /Early start\s*\+\d+/,
  );
  assert.match(await page.locator("#progress").innerText(), /2 waves/);
  await page.screenshot({ path: "dist/overlap.jpg" });
  await click("speed");
  await click("speed");
  await plantAt(-29, -11);
  await page.locator("#towerPanel .grow").waitFor();
  for (const n of [3, 6]) {
    await page.waitForFunction(
      (count) => JSON.parse(localStorage["sporebound-v1"]).daily.waves >= count,
      n,
      { timeout: 100000 },
    );
    console.log(
      "Cleared",
      n,
      "spores",
      await page.locator("#cash").textContent(),
    );
    await click("upgrade");
  }
  assert.match(await page.locator("#towerPanel").innerText(), /Fully grown/i);
  assert.ok(await page.locator("#towerPanel .grow").isDisabled());
  await snap("max-level");
  await page.keyboard.press("Escape");
  console.log(
    "cleared",
    await page.evaluate(() => localStorage.getItem("sporebound-v1")),
  );
  await page.keyboard.down("z");
  await snap("walk");
  assert.notEqual(
    await page.locator("#compass").getAttribute("transform"),
    "translate(-27 -3) rotate(0) scale(2)",
  );
  await page.keyboard.up("z");
  await click("pause");
  await click("azerty");
  assert.match(await page.locator("#overlay").innerText(), /WASD/);
  await click("leave");
  await click("lobby");
  await click("toggleQuests");
  await page.locator('[data-action="claim:1"]').waitFor();
  await click("toggleQuests");
  await page.evaluate(() => {
    const k = "sporebound-v1",
      p = JSON.parse(localStorage[k]);
    if (
      p.daily.waves < 6 ||
      p.coins !== 6 * p.daily.waves ||
      p.diamonds !== 1 ||
      p.azerty
    )
      throw Error("Missing payout");
    p.medals = [0];
    p.amber = 190;
    delete p.coins;
    p.diamonds = 3;
    localStorage[k] = JSON.stringify(p);
  });
  await page.reload();
  await click("shop");
  await click("choose:11");
  assert.ok(await page.locator('[data-action="buy"]').isDisabled());
  assert.equal(await page.locator(".card.starLocked").count(), 12);
  await snap("locked-tower");
  await click("choose:3");
  assert.equal(await page.locator(".card.selected .starGate").count(), 0);
  assert.match(await page.locator('[data-action="buy"]').innerText(), /150/);
  await click("buy");
  assert.ok(await page.locator(".addStar").isEnabled());
  await snap("rank-up");
  await click("addStar");
  await snap("star");
  await click("close");
  await page.reload();
  await page.waitForTimeout(1200);
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage["sporebound-v1"]),
  );
  assert.equal(saved.coins, 40);
  assert.equal(saved.diamonds, 0);
  assert.deepEqual(Object.values(saved.stars), [1]);
  assert.ok(!("amber" in saved));
  assert.deepEqual(saved.deck, [0, 1, 2, 3]);
  assert.ok(saved.daily.waves >= 6);
  assert.equal(saved.azerty, false);
  assert.equal(saved.daily.upgrades, 5);
  await click("guide");
  await click("visit:3");
  await page.locator("#interact").waitFor();
  await snap("hats");
  await click("interact");
  await click("hatsItem:1");
  await click("close");
  await click("guide");
  await click("visit:4");
  await snap("trails");
  await page.keyboard.press("e");
  await click("trailsItem:1");
  await click("close");
  await page.reload();
  await page.locator(".brand").waitFor();
  const styled = await page.evaluate(() =>
    JSON.parse(localStorage["sporebound-v1"]),
  );
  assert.equal(styled.hats, "Acorn");
  assert.equal(styled.trails, "#ffb32f");
  assert.equal(styled.coins, 5);
  assert.deepEqual(styled.daily.buttons, [...new Set([...saved.daily.buttons, 2, 3])]);
  await click("pause");
  await click("clickWalk");
  await click("close");
  // Approach the eastern spring between the stalls, clear of the catalog ring.
  await click("guide");
  await click("home");
  await page.waitForTimeout(500);
  await page.mouse.move(600, 411);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(758, 511);
  await page.mouse.up({ button: "right" });
  await page.waitForTimeout(300);
  await page.mouse.click(683, 113);
  await page.waitForFunction(
    () => JSON.parse(localStorage["sporebound-v1"]).daily.buttons.includes(1),
    null,
    { timeout: 18000 },
  );
  await click("guide");
  await click("home");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await click("toggleQuests");
  await snap("phone-quests");
  await click("claim:1");
  const claimed = await page.evaluate(() =>
    JSON.parse(localStorage["sporebound-v1"]),
  );
  assert.equal(claimed.coins, 20);
  assert.equal(claimed.diamonds, 1);
  assert.ok(claimed.daily.claimed.includes(1));
  assert.equal(await page.locator('[data-action="claim:1"]').count(), 0);
  await click("toggleQuests");
  await click("shop");
  await snap("phone-shop");
  await click("previewLevel:2");
  assert.ok(await page.locator(".shopPaths").isHidden());
  await click("previewLevel:5");
  await click("previewPath:B");
  assert.equal(
    await page.locator(".shopPaths [aria-pressed=true]").innerText(),
    "Quickvine",
  );
  await click("choose:10");
  const scroll = await page.locator(".grid").evaluate((el) => el.scrollTop);
  await click("choose:15");
  assert.equal(
    await page.locator(".grid").evaluate((el) => el.scrollTop),
    scroll,
  );
  assert.ok(
    await page
      .locator(".panel")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );

  await click("close");
  await page.setViewportSize({ width: 1366, height: 768 });
  await click("guide");
  await click("visit:1");
  await page.keyboard.down("w");
  await page.locator(".mapList").waitFor({ timeout: 8000 });
  await page.keyboard.up("w");
  await snap("maps-unlocked");
  await click("level:1");
  await snap("creek-difficulty");
  await click("start:0");
  await snap("creek");
  assert.equal(await page.locator("#route polyline").count(), 3);
  assert.equal(await page.locator(".slot .towerRole").count(), 4);
  await click("wave");
  await page.locator("#dots circle").nth(1).waitFor({ state: "attached" });
  await snap("creek-wave");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("creek-phone");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
