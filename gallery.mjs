import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { catalog, paths } from "./game.js";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1650, height: 3374 },
  });
  await page.addInitScript(() => {
    window.samples = [];
    const encode = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (...args) {
      const src = encode.apply(this, args);
      if (this.width === 196 && this.height === 196) window.samples.push(src);
      return src;
    };
  });
  await page.goto(pathToFileURL("dist/index.html").href);
  await page.locator(".brand").waitFor();
  const names = catalog(readFileSync("towers.csv", "utf8")).map((t) => t.name);

  const count = await page.evaluate(
    async ({ names, paths }) => {
      const forms = window.samples.slice(0, names.length * 9);
      const gallery = document.createElement("section");
      gallery.id = "growthSheet";
      gallery.innerHTML = `<style>
   #growthSheet{position:fixed;inset:0;z-index:50;padding:27px 38px;background:radial-gradient(ellipse at top,#205548,#081e21);color:#ffebbe;font:700 33px var(--book)}
   #growthSheet header,#growthSheet article {display:grid;grid-template-columns:230px repeat(3,1fr);align-items:center;text-align:center;gap:12px}
   #growthSheet header{margin:8px 0 16px}
   #growthSheet header span{font:700 21px system-ui;color:#9be0c1}
   #growthSheet article{height:163px;border-top:1px solid #8eac8a55;font-size:23px}
   #growthSheet article>div {background:#0b211f75;border:1px solid #f1d8a43b;border-radius:20px;display:grid;grid-template-columns:repeat(3,1fr);justify-items:center}
   #growthSheet article small {grid-column:span 3;font:600 16px system-ui;color:#ebdaa9;padding-bottom:4px}
   #growthSheet article div:last-child small{color:#8edaca}
   </style><header>Sporebound<span>Levels 1 → 2 → 3</span><span>Gold &nbsp; 4 → 5 → 6</span><span>Teal &nbsp; 4 → 5 → 6</span></header>`;
      for (const [i, name] of names.entries()) {
        const row = document.createElement("article");
        row.innerHTML = "<span>" + name + "</span>";
        const offset = names.length + i * 8;
        for (let j = 0; j < 3; j++) {
          const group = document.createElement("div");
          for (let n = 0; n < 3; n++) {
            const k = j * 3 + n;
            const img = new Image(120, 120);
            img.src = forms[k === 0 ? i : offset + k - 1];
            group.append(img);
          }
          const label = document.createElement("small");
          label.textContent = j === 0 ? "Shared growth" : paths[i][j - 1][0];
          group.append(label);
          row.append(group);
        }
        gallery.append(row);
      }
      document.body.append(gallery);
      await Promise.all(
        [...gallery.querySelectorAll("img")].map((img) => img.decode()),
      );
      await document.fonts.ready;
      return new Set(forms).size;
    },
    { names, paths },
  );
  assert.equal(count, names.length * 9);
  await page.screenshot({ path: "TowerPaths.png" });
  for (const [first, path] of [[12, "Harvest.png"], [16, "Canopy.png"]]) {
    const row = await page.locator("#growthSheet article").nth(first).boundingBox();
    await page.screenshot({
      path, clip: { x: 0, y: row.y, width: 1650, height: row.height * 4 },
    });
  }
  // One row per plant, alternating the two base colors to show both paths.
  await page.evaluate(() => {
    const sheet = document.querySelector("#growthSheet");
    const header = sheet.querySelector("header");
    header.innerHTML =
      "Sporebound" +
      Array.from(
        { length: 6 },
        (_, i) => "<span>Level " + (i + 1) + "</span>",
      ).join("");
    for (const [i, row] of [...sheet.querySelectorAll("article")].entries()) {
      const groups = row.querySelectorAll("div");
      row.replaceChildren(
        row.firstChild,
        ...groups[0].querySelectorAll("img"),
        ...groups[1 + (i % 2)].querySelectorAll("img"),
      );
    }
    sheet.insertAdjacentHTML(
      "beforeend",
      `<style>
      #growthSheet {padding: 20px 30px; width: 1130px; box-sizing:border-box}
      #growthSheet header,#growthSheet article {grid-template-columns: 196px repeat(6,1fr);justify-items:center;gap:0}
      #growthSheet article {height:133px;font:600 19px system-ui}
      #growthSheet header {font:700 26px system-ui;height:48px;margin:0 0 8px}
      #growthSheet article span {justify-self:start;padding-left:12px}
      #growthSheet img {width:130px;height:130px}
    </style>`,
    );
  });
  await page.screenshot({
    path: "TowerGrowth.png",
    clip: { x: 0, y: 0, width: 1130, height: 2756 },
  });
} finally {
  await browser.close();
}
