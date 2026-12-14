import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as game from "./game.js";

const browser = await chromium.launch({channel: "msedge", args: ["--enable-unsafe-swiftshader"]});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors = [];
  page.on("pageerror", e => { console.log(e.message); errors.push(e.message); });
  page.setDefaultTimeout(16000);
  const medals = game.maps.flatMap(m => m.chapters.flatMap((_, c) =>
    game.difficulties.map((_, d) => game.medalId(m, d, c))));
  const owned = game.catalog(readFileSync("towers.csv","utf8")).map(t => t.i);
  await page.addInitScript(p => {
    localStorage["sporebound-v1"] ??= JSON.stringify(p);
  }, {medals,owned,deck:[0,16,17,18,19],coins:2500});
  await page.goto(pathToFileURL("dist/index.html").href);
  const click = action => page.locator('[data-action="'+action+'"]').first().click();
  const snap = async name => {
    await page.waitForTimeout(360);
    await page.screenshot({path:"dist/"+name+".jpg"});
  };
  await page.locator(".inventory").waitFor();
  await snap("champion");
  await click("shop");
  for (const id of [16,17,18,19]) {
    await click("choose:"+id);
    await snap("canopy-"+id);
    const before = await page.locator(".specimen").getAttribute("src");
    await click("skin");
    assert.ok(before !== await page.locator(".specimen").getAttribute("src"));
    assert.equal(await page.locator(".skinToggle").innerText(), "Use original");
  }
  await snap("starlight");
  await page.reload();
  await click("shop");
  await click("choose:19");
  assert.equal(await page.locator(".skinToggle").innerText(), "Use original");
  await click("close");
  await click("guide");
  await click("visit:1");
  await page.keyboard.down("z");
  await page.locator(".mapList").waitFor();
  await page.keyboard.up("z");
  await click("rewards");
  assert.equal(await page.locator(".rewardList .earned").count(),45);
  assert.doesNotMatch(await page.locator(".rewardList").innerText(),/undefined/);
  await snap("rewards");
  await click("map");
  await click("level:0");
  await click("preview:3");
  for (const width of [320,390,1366]) {
    await page.setViewportSize({width,height:width>600?768:844});
    await snap("endless-"+width);
    assert.ok(await page.locator(".difficulty b").evaluateAll(els=>els.every(el=>el.scrollWidth<=el.clientWidth+1)));
  }
  await click("start:3");
  assert.match(await page.locator("#waves").innerText(),/∞/);
  await click("wave");
  await snap("endless-run");
  assert.deepEqual(errors,[]);
  console.log("Skins, village, rewards and Endless passed");
} finally {
  await browser.close();
}
