// Pack dist/index.html into site/ for web hosting. The 100 MB page travels
// as a compressed file of about 15 MB, and works on any static host.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const packed = gzipSync(readFileSync("dist/index.html"), { level: 9 });
const version = createHash("sha256").update(packed).digest("hex").slice(0, 10);
mkdirSync("site", { recursive: true });
// A neutral extension stops hosts from unpacking it on the way.
writeFileSync("site/game.bin", packed);
writeFileSync(
  "site/index.html",
  `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sporebound</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-content: center; text-align: center; background: #12302a; color: #f4fbef; font: 600 20px system-ui, sans-serif; }
      progress { width: min(320px, 80vw); height: 10px; accent-color: #a5e582; }
    </style>
  </head>
  <body>
    <p role="status">Growing Mushroom Village…</p>
    <progress max="${packed.length}" value="0" aria-label="Loading"></progress>
    <script type="module">
      const bar = document.querySelector("progress");
      try {
        const response = await fetch("game.bin?v=${version}");
        if (!response.ok) throw Error(response.status);
        const count = new TransformStream({
          transform(chunk, out) {
            bar.value += chunk.length;
            out.enqueue(chunk);
          },
        });
        const game = await new Response(
          response.body.pipeThrough(count).pipeThrough(new DecompressionStream("gzip")),
        ).text();
        document.open();
        document.write(game);
        document.close();
      } catch (error) {
        console.error(error);
        bar.remove();
        document.querySelector("p").textContent =
          "The game could not load. Refresh the page or update your browser.";
      }
    </script>
  </body>
</html>
`,
);
console.log("site/ is ready, " + (packed.length / 1e6).toFixed(1) + " MB");
