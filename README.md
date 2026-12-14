# Sporebound

A single-player, 3D tower defense game. The playable slice includes Mushroom Village, Sunny Meadows, Pebble Creek, Honeycomb Hills, Spiderwood and The Forgotten Picnic.

## Play

Open `dist/index.html` in a browser with WebGL 2 enabled after building. The page includes the game, models, icons and fonts, so it can also run offline. On a fresh checkout, use Node 22.12 or later and run `npm ci`, then `npm run build`. Use `npm run dev` for live development.

Browser storage saves coins, diamonds, tower ranks, owned towers, equipment, campaign stars and sound settings after each change. Keep using the same browser and address. The local file and development server have separate saves. Reloading abandons the current run but keeps previously banked rewards. The game keeps a spare copy of the last save that loaded. If a save is damaged, it restores that copy and keeps the damaged one under `sporebound-v1-damaged-` in browser storage.

To host the game, run `npm run build` and then `node web.mjs`. Upload the `site` folder to any static host. With GitHub Pages set to GitHub Actions, each push to `main` publishes it.

## How to play

Follow the paths around the Great Oak or press **M** to travel to a shop. Step into the glowing circle at each entrance. Acorn Atelier sells hats, including a wearable frog. Wisp Works sells light trails. Both use the same coins as the tower shop. You can switch between purchased items for free.

The market curves around the sundial. Look for the magnifying glass on the teal mushroom stall to open the **Enemy catalog**, or press **M** and choose it in the Village guide. Click the stall, step onto its book circle or press **E** nearby. Each entry shows the enemy's first map and wave, with stats for that encounter on Easy. The outer garden trail loops past the watering can and through the terracotta tunnel.

Use the arrow on the right or press **J** to hide or show daily quests while exploring the village. The panel starts collapsed on phones. Your choice is saved locally. Find five gold buttons, clear three waves, and complete a rotating tower task. Claim completed rewards before the countdown ends at local midnight. Daily progress resets with the device's calendar and has no streak penalty.

Open **Inventory** on the left or visit the striped tower shop. The grid shows fully grown towers on the gold path. Select any tower, including a locked one, to preview levels 1–6. Levels 4–6 let you compare gold and teal paths. The stats include your permanent ranks and the spore cost to plant or upgrade to that level. Previewing a tower never spends currency. Every player starts with Pea Sprout, Boomshroom and Frost Fern. Unlock the other seventeen towers with coins and equip up to five. Step on the PLAY stone at the blue portal, then choose a map, chapter and difficulty. Each map has three chapters with separate clear records. Complete Easy before Medium and Medium before Hard in each chapter. For later chapters, clear the same difficulty in the previous chapter as well. You can preview locked stages to see which wins are missing. Use the trash icon to unequip a tower and the plus slot to add an owned tower. The shop and the level screen share one saved loadout. Earn a permanent star for the first win on each difficulty in each chapter. Each map has nine stars, for a campaign total of 45. Locked maps show how many more stars you need. Maps open at zero through four campaign stars. Select a difficulty to see starting resources, enemy counts, health ranges and full-clear rewards. Choose Play to start or Back to return to the map. Stars unlock shop choices and are never spent. Repeat wins still pay coins and diamonds. Campaign progress counts the best number of cleared waves per map, chapter and difficulty, out of 900 total.

## Star rewards

Open **Rewards** on the forest map to see what each of the 45 stars unlocks. In the tower shop, select an owned tower and choose **Use Starlight** to equip its earned skin for free. Choose **Use original** to switch back. At 30 stars, choose **Endless** beside Hard to set a survival record for any map and chapter. Decorations appear in the village from 33 stars through the final crown at 45. See [the full schedule](PROGRESSION.md).

Mirror Orchid copies the nearest attacking tower and its upgrades from the orchid's position. Spore Cannon hits groups on the ground from far away. Elder Oak rewards mixing different attackers within its reach. Eclipse Bloom marks enemies purple for four seconds so other towers hit them harder.

## Sunny Meadows rewards

| Difficulty | Waves | Heartshroom HP | Starting spores | Enemy HP | Coins per wave | Win bonus |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Easy | 10 | 100 | 750 | 80% | 6 | 60 |
| Medium | 20 | 75 | 500 | 117% | 8 | 80 |
| Hard | 30 | 50 | 350 | 142% | 10 | 100 |

You can also tap a circle or press **E** nearby. After closing a menu, leave the circle and walk back in to reopen it. In the tower shop, select an owned tower to spend 3, 6 and 10 diamonds on its three permanent ranks. Ranks one, two and three respectively give 10%, 25% and 45% more damage, root duration, spore yield or haste bonus. The multiplier also applies to in-run upgrades. Daily tasks grant one diamond each. Every fifth wave grants one diamond. Victory adds one, two or three more for totals of 3, 6 or 9 diamonds.

The upper left shows your spore balance. Coral prices and dimmed portraits mark towers you cannot afford yet. Use spores to plant on open grass. A first Sunny Meadows Easy win earns 120 coins and opens Thorn Cactus in the shop for 150. Save the Easy rewards from the first two maps to buy Bell Hive for 320 before Honeycomb Hills. New towers appear in the shop through 25 of the 45 campaign stars. Flintcap strips armor for the tougher beetles on Medium. Drumroot heals the Heartshroom after a full wave and boosts nearby towers. Only the strongest heal applies. Old amber balances convert to coins one for one. In-level spores reset on each run.

Farm towers offer three ways to earn spores. Sun Cup pays for each full wave. Berry Basket pays on kills in range. Acorn Vault pays capped interest on the lower of your balance at the start and end of each wave. Only the best eligible basket or vault pays per event. Wind Lily extends nearby attack range and Ember Rose increases attack damage. Each aura uses the strongest bonus of its kind, so different bonuses work together.

Each tower grows through six levels. At level 3, preview both paths before buying level 4. That choice stays with the individual tower through level 6. Plant two Pea Sprouts and you can give one Goldburst for piercing shots and explosions, and the other Quickvine for rapid volleys across multiple enemies. Tower ranks apply to both paths. Stat icons, labels and colors match across the shop, loadout and live upgrade panel.

Sunny Meadows spans 74 × 52 metres. Enemies keep their normal speed outside tower range. Shallow ponds can be crossed on foot. Plant towers on clear grass outside the ponds and away from solid props.

Pebble Creek spans 112 × 76 metres. Two lanes cross a lake on separate bridges and join on the far shore. Defend the shared bend or split your deck between the bridges. River Beetles have crystal shells and extra health. Crown Beetle takes the boss slot. Enemies have 50% more health than in the meadow and coin payouts double. Honeycomb Hills adds a shorter air route for Honey Wasps and the Queen Wasp. Plant Pea Sprouts, Bell Hives, Stormcaps, Moonshrooms or Eclipse Blooms where the purple arrows join the road. Honey slows the guardian by 45% and blocks tower placement. Jump to escape. Enemies have a 2.15 health multiplier and wins pay three times the Meadow coins.

Spiderwood takes place beneath a giant spider nest. Defend the crossing to hit enemies twice. Each Dusk Spider releases two fast spiderlings on defeat. The Broodmother releases six. Ground webs block planting and slow the guardian by 63% until you jump clear. Enemy health scales to 3.1 times the Meadow baseline. Wins pay four times the Meadow coins.

The Forgotten Picnic winds across a giant picnic cloth and under a fallen soda can. Climb the cookies to reach the sandwiches. Jam prevents planting, slows the guardian by 45% and speeds up ants by 50%. Jump clear and defend the exits. Sugar Raiders attack in pairs every fifth wave. The Ant Emperor leads every tenth wave. Enemy health scales to 4.5 times the Meadow baseline. Wins pay five times the Meadow coins.

Across the campaign, waves 5, 15 and 25 have 6% extra health. Every tenth wave brings a boss. Honeycomb Hills also sends one extra wasp every fifth wave.

See [progression results](PROGRESSION.md).

Try a Pea Sprout near the entrance and a Boomshroom inside a bend. A Frost Fern near a cluster of towers keeps bugs in range longer. Ants cost 5 health, beetles cost 10, and Slug ends the run if it gets through. It appears every tenth wave. Clear the last wave to earn that difficulty's star on your first win.

| Input | Action |
| --- | --- |
| ZQSD (WASD with AZERTY off) or virtual stick | Move. AZERTY starts enabled. The game remembers later changes in Settings. |
| Shift / Space | Run / jump. Tap for a short hop, hold for a higher jump onto props. |
| Right drag or swipe / wheel / R | Look up, down and around in third person / zoom / reset camera |
| M / J | Village travel guide / daily quests |
| E | Interact with a nearby building or tower |
| 1–5 or tower card, then click grass | Build |
| Hover or keyboard-focus a tower card | Inspect planting cost, stats including ranks, and specialty |
| Click a planted tower | Compare forms, choose a path, upgrade or sell for 70% of total spend. The wave keeps running. |
| Click open ground, press Escape or use the panel close button | Dismiss tower details |
| Hold left click or touch and hold during a wave | Fire the guardian's staff at enemies within 9 m. Towers act automatically. |
| Enter | Start wave 1 or call the next wave early when the bonus appears |
| Upper-left speed button | Cycle combat through 1×, 1.5× and 2×. Each level starts at 1×. |

After wave 1 starts, the next wave begins automatically when the field is clear and no enemies remain to spawn. Once half of the newest wave's enemies have died or reached the Heartshroom, you can call the next wave immediately. The spore bonus starts at up to 40 and falls with time and the number of enemies left. Each overlapping wave keeps its own enemy strength, spawn timing, Sun Cup eligibility and completion rewards.
| Escape | Cancel placement, close a panel or pause |

## Implementation

- Run `blender -b --factory-startup -P projectiles.py` to recreate `Projectiles.blend` and 13 GLBs. The simulation tracks shots in flight and applies damage on impact. `view.js` animates the Blender models, recoil and impact petals. `sound.js` synthesizes launches, impacts and chimes with Web Audio. Use Forest sounds in Settings to mute them.

- `game.js` contains the simulation, tower paths, shop prices and placement rules. `towers.csv` defines base stats. Use `node balance.mjs` to compare each fully grown tower on Hard wave 20 with a fixed placement and artificially funded upgrades.
- Run `blender -b --factory-startup -P canopy.py` for the four late towers, their younger forms and projectiles. Run `blender -b --factory-startup -P crown.py` for the final village reward. After building, `node check-shop.mjs` verifies every preview and `node check-endgame.mjs` checks skins, rewards and Endless.
- The original tower models are now level 6. Regenerate them with `build.py`, `village.py` and `harvest.py` before running `blender -b --factory-startup -P nursery.py`. This creates 80 complete younger plants in `models/nursery/` and a six-stage gallery in `Nursery.blend`. Both specializations share the same plant. From level 4, the game colors the planting base gold for path A and teal for path B. The old additive growth pieces are excluded from the build. After building, `node gallery.mjs` checks all 180 portraits and saves the path and growth galleries, including `Canopy.png`.
- `main.js` manages the HUD, input, audio, saves and simulation timing. `view.js` loads Blender exports, batches scenery, renders portraits and animates objects. The guardian uses a Blender walk cycle, blended by ground speed. Regenerate the animated guardian, interchangeable hats, plaza and moths with `blender -b --factory-startup -P walk.py` (outputs `GuardianWalk.blend`, `Plaza.blend` and their GLBs).
- `movement.js` builds collision shapes from the same placements as the visible props. Major props support jumping and landing. Small flowers, grass and fronds are decorative. `forest-ui.css` and `moonwood.svg` provide the menu theme.
- Run `blender -b --factory-startup -P picnic.py` to export the picnic models and trail. Run `node check-honey.mjs --picnic` for the map selection and boss wave checks.
- Run `blender -b --factory-startup -P spiderwood.py` to export the Spiderwood models and road. Run `node check-honey.mjs --spiderwood` to check a fresh save and a crowded boss wave.
- Run `blender -b --factory-startup -P fauna.py` to rebuild Fauna.blend and the ten campaign models in models/fauna. Returning creatures keep their original designs. Spiderwood supplies the adult spiders and Honeycomb Hills supplies the animated wings.
- Run `blender -b --factory-startup -P honey.py` to rebuild Honeycomb Hills, the River Beetle shell, wasps and both paths. Run `node check-honey.mjs` to inspect the new map and crowded boss wave.
- `creek.js` places the flooded forest. Run `blender -b --factory-startup -P creek.py` to regenerate the Pebble Creek Blender scene, GLBs and shared lane coordinates in `creek-paths.json`.
- `meadow.js` places the windmill, rolling hills, flower banks and corrupted entrance around Sunny Meadows. Run `blender -b --factory-startup -P meadow.py` to regenerate `SunnyMeadows.blend` and its models.
- `forest.js` lays out the village. `hub.js` defines the destinations, cosmetics and daily tasks. `GreatOak.blend` contains the large oak, owl, flower species, shops and guardian variants. Regenerate those files with `blender -b --factory-startup -P grove.py`. This replaces the generated scene and its GLBs.
- `blender -b --factory-startup -P garden.py` regenerates `Garden.blend` and the BugLibrary, WateringCan and PotTunnel models.
- `Sporebound.blend` contains the first three towers and three enemies. `Village.blend` contains the original nine shop towers, guardian, buildings and environment. Ground is hidden in the source gallery. The game loads individual GLBs from `models/`.
- Blender 4.4 can regenerate assets with `blender -b --factory-startup -P build.py` and `blender -b --factory-startup -P village.py`. These overwrite generated assets and Blender scenes. Save manual edits separately. After editing the control points in `trail.json`, run `blender -b --factory-startup -P meadow.py`. It uses `valley.py` to generate both the trail mesh and `meadow-path.json`, the shared path for enemies, placement and the minimap. Rebuild the web game after asset changes.
- `npm test` runs the simulation tests, including victories on all five maps across all difficulties. Run `node progression.mjs` to compare builds. `npm run test:browser` builds the offline page, runs Playwright with Microsoft Edge, and saves diagnostic screenshots in `dist/`. The purchase test uses extra coins in an isolated browser context.

The game uses Three.js, Lucide and the device's system font. Its 3D assets are generated in Blender.

