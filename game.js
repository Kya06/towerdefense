import picnicPath from "./picnic-path.json" with { type: "json" };
import spiderPath from "./spider-path.json" with { type: "json" };
import honeyPaths from "./honey-paths.json" with { type: "json" };
import creekPaths from "./creek-paths.json" with { type: "json" };
import path from "./meadow-path.json" with { type: "json" };
export const difficulties = [
  {
    name: "Easy",
    waves: 10,
    hp: 100,
    cash: 750,
    mob: 0.8,
    reward: 1,
    coins: 6,
  },
  {
    name: "Medium",
    waves: 20,
    hp: 75,
    cash: 500,
    mob: 1.17,
    reward: 2,
    coins: 8,
  },
  {
    name: "Hard",
    waves: 30,
    hp: 50,
    cash: 350,
    mob: 1.42,
    reward: 3,
    coins: 10,
  },
];
// [campaign stars, coins]. IDs keep the economy independent of display order.
const shop = {
  thorn_cactus: [1, 150],
  bell_hive: [2, 320],
  flintcap: [3, 350],
  berry_basket: [4, 400],
  wind_lily: [6, 475],
  toxic_bloom: [7, 550],
  dew_bell: [9, 650],
  stormcap: [10, 800],
  sun_cup: [12, 950],
  acorn_vault: [13, 1100],
  ember_rose: [15, 1400],
  drumroot: [16, 1750],
  moonshroom: [18, 2400],
  mirror_orchid: [20, 3000],
  spore_cannon: [22, 3800],
  elder_oak: [24, 4600],
  eclipse_bloom: [25, 5500],
};
// Every first clear grants one shop option, skin, village feature or mode.
const skinStars = {
  pea_sprout: 5, boomshroom: 8, frost_fern: 11, thorn_cactus: 14,
  bell_hive: 17, flintcap: 19, berry_basket: 21, wind_lily: 23,
  toxic_bloom: 26, dew_bell: 27, stormcap: 28, sun_cup: 29,
  acorn_vault: 31, ember_rose: 32, drumroot: 34, moonshroom: 35,
  mirror_orchid: 37, spore_cannon: 38, elder_oak: 40, eclipse_bloom: 41,
};
export const decorations = {
  33: "Plaza flowers", 36: "Sun banners", 39: "Portal lanterns",
  42: "Moon lilies", 43: "Orchid garden", 44: "Golden stars", 45: "Champion’s crown",
};
export const endlessStars = 30;
export const endless = { ...difficulties[1], name: "Endless", waves: Infinity, reward: 0 };
export const modes = [...difficulties, endless];
// Classify by the base tower's main job, regardless of its upgrade path.
const roles = {
  pea_sprout: "Shooter",
  bell_hive: "Shooter",
  moonshroom: "Shooter",
  frost_fern: "Effect",
  toxic_bloom: "Effect",
  flintcap: "Effect",
  dew_bell: "Effect",
  boomshroom: "Splash",
  thorn_cactus: "Splash",
  stormcap: "Splash",
  sun_cup: "Farm",
  drumroot: "Support",
  berry_basket: "Farm",
  acorn_vault: "Farm",
  wind_lily: "Support",
  ember_rose: "Support",
  mirror_orchid: "Support",
  spore_cannon: "Splash",
  elder_oak: "Support",
  eclipse_bloom: "Effect",
};
export function catalog(csv) {
  return csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line, i) => {
      const [values, effect] = line.split('"');
      const [id, name, cost, dmg, rate, range, targets] = values.split(",");
      return {
        i,
        id,
        name,
        cost: +cost,
        dmg: +dmg,
        rate: +rate,
        range: +range,
        targets,
        effect,

        role: roles[id],
        requiredStars: shop[id]?.[0] ?? 0,
        skinStars: skinStars[id],
        price: shop[id]?.[1] ?? 0,
      };
    });
}
export const fresh = () => ({
  coins: 0,
  diamonds: 0,
  stars: {},
  owned: [0, 1, 2],
  deck: [0, 1, 2],
  medals: [],
  bestWaves: {},
  skins: {},
  endlessBest: {},
  sound: true,
  azerty: true,
  keyboardVersion: 2,
  clickWalk: false,
  hats: "Guardian",
  trails: "none",
  wardrobe: ["Guardian", "none"],
});
export function readProfile(saved) {
  const p = { ...fresh(), ...saved, coins: saved?.coins ?? saved?.amber ?? 0 };
  if (saved?.keyboardVersion !== 2) p.azerty = true;
  delete p.amber;
  p.stars = saved?.stars ?? saved?.ranks ?? {};
  delete p.ranks;
  return p;
}
// Open the save without ever writing over one that cannot be read. The last
// save that loaded stays in "-previous" and a damaged one moves to "-damaged-".
export function openSave(getStorage, key, now = Date.now()) {
  const parse = (raw) => {
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || Array.isArray(saved))
      throw Error("Not a save");
    for (const list of ["owned", "deck", "medals"])
      if (saved[list] != null && !Array.isArray(saved[list]))
        throw Error("Bad " + list);
    for (const name of Object.keys(saved))
      if (saved[name] === null) delete saved[name];
    return { profile: readProfile(saved), old: "amber" in saved || "ranks" in saved };
  };
  let storage, raw;
  try {
    storage = getStorage();
    raw = storage.getItem(key);
  } catch {
    return { profile: fresh(), writable: false, status: "unavailable" };
  }
  if (raw === null) return { profile: fresh(), writable: true, status: "new" };
  try {
    const { profile, old } = parse(raw);
    try {
      storage.setItem(key + "-previous", raw);
    } catch {
      // A full disk only costs the spare copy.
    }
    return { profile, writable: true, status: old ? "old" : "ok" };
  } catch {
    let writable = true,
      status = "reset",
      profile = fresh();
    try {
      storage.setItem(key + "-damaged-" + now, raw);
    } catch {
      writable = false;
    }
    try {
      profile = parse(storage.getItem(key + "-previous")).profile;
      status = "restored";
    } catch {
      // Nothing to fall back on.
    }
    return { profile, writable, status };
  }
}
export const starCosts = [3, 6, 10];
export function addStar(p, t) {
  const starCount = p.stars[t.id] ?? 0,
    price = starCosts[starCount];
  if (!p.owned.includes(t.i) || price == null || p.diamonds < price)
    return false;
  p.diamonds -= price;
  p.stars[t.id] = starCount + 1;
  return true;
}
export const starBoost = [0, 10, 25, 45];
export const deckLimit = 5;
export function setEquipped(p, index, equip) {
  const slot = p.deck.indexOf(index);
  if (equip) {
    if (!p.owned.includes(index) || slot !== -1 || p.deck.length >= deckLimit)
      return false;
    p.deck.push(index);
  } else {
    if (slot === -1 || p.deck.length <= 1) return false;
    p.deck.splice(slot, 1);
  }
  return true;
}
const bonus = (t) => 1 + starBoost[t.starCount ?? 0] / 100;
export function buy(p, t) {
  if (
    p.owned.includes(t.i) ||
    campaignStars(p) < t.requiredStars ||
    p.coins < t.price
  )
    return false;
  p.coins -= t.price;
  p.owned.push(t.i);
  setEquipped(p, t.i, true);
  return true;
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const field = { x: 37, z: 26, spawn: { x: -27, z: -3 } };

function route(coords) {
  const trail = coords.map(([x, z]) => ({ x, z }));
  const sections = trail.slice(1).map((b, i) => {
    const a = trail[i],
      len = dist(a, b);
    return { a, len, dx: (b.x - a.x) / len, dz: (b.z - a.z) / len };
  });
  return { trail, sections, length: sections.reduce((s, v) => s + v.len, 0) };
}
export const maps = [
  {
    id: "meadow",
    requiredStars: 0,
    healthScale: 1,
    bossArmor: 0,
    coinScale: 1,
    name: "Sunny Meadows",
    chapters: ["First Light", "Petal Rush", "Iron Bloom"],
    bounds: field,
    box: "-41 -29 82 58",
    spawn: field.spawn,
    yaw: 0.18,
    routes: [route(path)],
    boss: "Slug",
    caption: "One winding path through the flowers",
  },
  {
    id: "creek",
    requiredStars: 1,
    healthScale: 1.5,
    bossArmor: 2,
    coinScale: 2,
    name: "Pebble Creek",
    chapters: ["Twin Bridges", "High Water", "Iron Ford"],
    bounds: { x: 56, z: 38 },
    box: "-60 -42 120 84",
    spawn: { x: -24, z: -4 },
    yaw: -0.63,
    routes: creekPaths.map(route),
    beetle: "River Beetle",
    boss: "Crown Beetle",
    caption: "Two bridges and a shared final bend",
  },
  {
    id: "honey",
    requiredStars: 2,
    healthScale: 2.15,
    bossArmor: 5,
    coinScale: 3,
    name: "Honeycomb Hills",
    chapters: ["Golden Fork", "Hive Rush", "Royal Guard"],
    bounds: { x: 55, z: 37 },
    box: "-60 -42 120 84",
    spawn: { x: 4, z: 10 },
    yaw: 0.34,
    routes: honeyPaths.map(route),
    beetle: "River Beetle",
    boss: "Queen Wasp",
    caption: "Wasps and the Queen fly over the honey. Bring air defense.",
  },
  {
    id: "spiderwood",
    requiredStars: 3,
    healthScale: 3.1,
    bossArmor: 7,
    coinScale: 4,
    name: "Spiderwood",
    chapters: ["Silk Trail", "Nest Stirring", "Web Guard"],
    bounds: { x: 56, z: 38 },
    box: "-60 -42 120 84",
    spawn: { x: 1, z: 6 },
    yaw: 0.22,
    routes: [route(spiderPath)],
    beetle: "River Beetle",
    boss: "Broodmother",
    caption: "Spiders split into spiderlings. Jump over sticky webs.",
  },
  {
    id: "picnic",
    name: "The Forgotten Picnic",
    chapters: ["First Crumbs", "Sugar Rush", "Last Stand"],
    requiredStars: 4,
    healthScale: 4.5,
    bossArmor: 9,
    coinScale: 5,
    bounds: { x: 55, z: 38 },
    box: "-60 -42 120 84",
    spawn: { x: 4, z: 10 },
    yaw: 0.39,
    routes: [route(picnicPath)],
    beetle: "River Beetle",
    boss: "Ant Emperor",
    jam: [
      [-4, 2, 4.2],
      [-39, 9, 4.6],
      [13, 13, 4.8],
      [34, -9, 4.85],
      [27, -27, 3.8],
    ].map(([x, z, s]) => ({ x, z, s })),
    caption: "Spilled jam speeds up ants and slows your guardian.",
  },
];
export const inJam = (p, map) =>
  map.jam?.some(
    ({ x, z, s }) => (p.x - x) ** 2 + ((p.z - z) / 0.8) ** 2 < s * s,
  ) ?? false;
for (const map of maps) {
  map.enemies = ["Black Ant", map.beetle ?? "Beetle", map.boss];
  if (map.id === "honey") map.enemies.push("Honey Wasp");
  if (map.id === "spiderwood") map.enemies.push("Dusk Spider");
  if (map.id === "picnic") map.enemies.push("Sugar Raider");
  map.end = map.routes[0].trail.at(-1);
  map.markers = [...map.routes.map((l) => l.trail[0]), map.end];
}
export const { trail, length } = maps[0].routes[0];
export function payouts(map, d, chapter = 0) {
  const waveCoins = d.coins * map.coinScale;
  if (d === endless) return { waveCoins, winCoins: 0, totalCoins: 0, diamonds: 0 };
  const winCoins = (10 + 5 * chapter) * waveCoins;
  return {
    waveCoins,
    winCoins,
    totalCoins: waveCoins * d.waves + winCoins,
    diamonds: Math.floor(d.waves / 5) + d.reward,
  };
}
// Chapter one keeps the original keys so old clears and best waves carry over.
export function medalId(map, d, chapter = 0) {
  if (chapter) return map.id + "-" + d + "-" + chapter;
  return map === maps[0] ? d : map.id + "-" + d;
}
export const maxStars = (map) =>
  (map ? [map] : maps).reduce((sum, m) => sum + m.chapters.length * difficulties.length, 0);
// Count known map, chapter and difficulty combinations once, including old saves.
export const campaignStars = (profile) => progress(profile).medals;
// Temporary playtest switch. Saves, medals and shop gates stay unchanged.
export const openMapsForTesting = false;
export function unlocked(profile, map, testing = openMapsForTesting) {
  return (
    maps.includes(map) &&
    (testing || campaignStars(profile) >= map.requiredStars)
  );
}
export function missingClears(profile, map, chapter, difficulty) {
  const cleared = (c, d) => profile.medals.includes(medalId(map, d, c));
  // Keep previously completed stages replayable on older saves.
  if (cleared(chapter, difficulty)) return [];
  const missing = [];
  if (chapter > 0 && !cleared(chapter - 1, difficulty))
    missing.push(`Chapter ${chapter} ${difficulties[difficulty].name}`);
  if (difficulty > 0 && !cleared(chapter, difficulty - 1))
    missing.push(`Chapter ${chapter + 1} ${difficulties[difficulty - 1].name}`);
  return missing;
}
export const endlessKey = (map, chapter) => map.id + "-" + chapter;
export function recordProgress(profile, r) {
  if (r.d === endless) {
    const key = endlessKey(r.map, r.chapter);
    profile.endlessBest[key] = Math.max(profile.endlessBest[key] || 0, r.cleared);
    return false;
  }
  const i = difficulties.indexOf(r.d);
  const key = medalId(r.map, i, r.chapter);
  profile.bestWaves[key] = Math.max(profile.bestWaves[key] || 0, r.cleared);
  if (r.done !== "Victory" || profile.medals.includes(key)) return false;
  profile.medals.push(key);
  return true;
}
export function progress(profile, map) {
  const selected = map ? [map] : maps;
  let total = 0,
    complete = 0,
    medals = 0;
  for (const m of selected)
    difficulties.forEach((d, i) => {
      for (const chapter of m.chapters.keys()) {
        const key = medalId(m, i, chapter);
        total += d.waves;
        if (profile.medals.includes(key)) {
          medals++;
          complete += d.waves;
        } else complete += Math.min(d.waves - 1, profile.bestWaves[key] || 0);
      }
    });
  return {
    medals,
    complete,
    total,
    percent: Math.floor((100 * complete) / total),
  };
}
export const riverX = (z) => -4 + 1.6 * Math.sin(z * 0.125);
export const lakeWidth = (z) =>
  14.8 + 3.1 * Math.cos(z * 0.106) + 1.2 * Math.sin(z * 0.24);
export const onBridge = (x, z) =>
  Math.abs(Math.abs(z) - 13) < 2 &&
  Math.abs(x - riverX(13 * Math.sign(z))) < 18.65;
export const inLake = (x, z) => Math.abs(x - riverX(z)) < lakeWidth(z);
export function trailDistance(p, map = maps[0]) {
  let best = Infinity;
  for (const lane of map.routes)
    for (const { a, len, dx, dz } of lane.sections) {
      const x = p.x - a.x,
        z = p.z - a.z;
      const t = Math.max(0, Math.min(len, x * dx + z * dz));
      best = Math.min(best, (x - t * dx) ** 2 + (z - t * dz) ** 2);
    }
  return Math.sqrt(best);
}
export function valid(r, p) {
  return (
    Math.abs(p.x) < r.map.bounds.x - 1 &&
    Math.abs(p.z) < r.map.bounds.z - 1 &&
    (!r.terrain || r.terrain.canPlant(p)) &&
    (r.map.id !== "creek" ||
      (Math.abs(p.x - riverX(p.z)) > lakeWidth(p.z) + 1.4 &&
        !onBridge(p.x, p.z))) &&
    trailDistance(p, r.map) >= 2 &&
    dist(p, r.map.end) > 2.6 &&
    r.towers.every((t) => dist(t, p) > 1.65)
  );
}
export function run(d, stars = {}, map = maps[0], chapter = 0) {
  return {
    d,
    map,
    chapter,
    payout: payouts(map, d, chapter),
    hp: d.hp,
    cash: d.cash,
    wave: 0,
    active: false,
    towers: [],
    bugs: [],
    waves: [],
    cleared: 0,
    flights: [],
    hits: [],
    earned: 0,
    diamonds: 0,
    stars: { ...stars },
    done: "",
    staff: 0,
  };
}
export function build(r, type, p) {
  if (!valid(r, p) || r.cash < type.cost) return;
  r.cash -= type.cost;
  const t = {
    x: p.x,
    z: p.z,
    type,
    level: 1,
    starCount: r.stars[type.id] ?? 0,
    spent: type.cost,
    cd: 0,
    charge: 0,
  };
  r.towers.push(t);
  return t;
}
// Path A and B are chosen independently for each planted tower.
export const paths = [
  [
    [
      "Goldburst",
      "Piercing peas, a third shot at 5 and golden explosions at 6.",
      "Piercing peas",
    ],
    [
      "Quickvine",
      "Rapid volleys split between enemies. Four shots at 6.",
      "Fast volleys",
    ],
  ],
  [
    [
      "Volcano Cap",
      "Larger blasts leave burning embers on enemies.",
      "Burn damage",
    ],
    [
      "Cluster Cap",
      "Secondary blasts hit separate groups along the trail.",
      "Multiple blasts",
    ],
  ],
  [
    [
      "Glacier",
      "Stronger chilling slows even the toughest bugs.",
      "Stronger slow",
    ],
    ["Snowfield", "Wide, frequent pulses cover more ground.", "Wider reach"],
  ],
  [
    ["Briar Fan", "Broad volleys pierce more targets.", "Extra pierce"],
    [
      "Glass Thorn",
      "Sharper needles ignore armor and deal heavy damage.",
      "Ignores armor",
    ],
  ],
  [
    ["Royal Swarm", "Bees attack several bugs at once.", "More targets"],
    [
      "Queen Guard",
      "Bees focus extra damage on bosses and beetles.",
      "Hunts elites",
    ],
  ],
  [
    ["Nightshade", "Stronger venom lingers longer.", "Lasting venom"],
    ["Spore Cloud", "Poison spreads around the target.", "Area poison"],
  ],
  [
    ["Magma", "Burning rock shards splash nearby bugs.", "Splash damage"],
    [
      "Obsidian",
      "Crush armor and deal extra damage to beetles.",
      "Breaks armor",
    ],
  ],
  [
    ["Tempest", "More arcs jump farther between bugs.", "Longer chains"],
    [
      "Thunderhead",
      "Stronger bolts keep their power through every jump.",
      "Stronger arcs",
    ],
  ],
  [
    ["Thicket", "Snare larger groups in one cast.", "More snares"],
    [
      "Deep Roots",
      "Hold enemies for longer and cast more often.",
      "Longer hold",
    ],
  ],
  [
    ["Harvest", "Collect a bigger payout each wave.", "More spores"],
    [
      "Dawn Chorus",
      "Earn spores and boost nearby attack speed.",
      "Speed boost",
    ],
  ],
  [
    [
      "War Drum",
      "A powerful rhythm boosts nearby attack speed.",
      "Faster attacks",
    ],
    ["Echo Grove", "A wider aura also boosts damage.", "Damage boost"],
  ],
  [
    ["Eclipse", "Charge faster and reach a higher peak.", "Faster charge"],
    ["Twin Moons", "Send moon shards at multiple targets.", "Split shots"],
  ],
  [
    ["Jam Jar", "Earn more spores for every nearby kill.", "More per kill"],
    [
      "Wild Bramble",
      "Cover a wider area and collect extra spores from beetles and bosses.",
      "Elite bounty",
    ],
  ],
  [
    [
      "Quick Interest",
      "Earn a higher percentage on small savings.",
      "Higher rate",
    ],
    ["Oak Reserve", "Raise the payout cap for large savings.", "Higher cap"],
  ],
  [
    ["Tailwind", "Give nearby towers a longer reach.", "Longer reach"],
    [
      "Trade Winds",
      "Cover more towers and speed up their attacks.",
      "Wider aura",
    ],
  ],
  [
    ["Wildfire", "Amplify the damage of nearby towers.", "More damage"],
    ["Kindle", "Boost attack speed alongside damage.", "Faster attacks"],
  ],
  [
    ["Quick Echo", "Repeat the copied attack faster.", "Faster copies"],
    ["Far Glass", "Find towers farther away and extend copied attacks.", "Longer reach"],
  ],
  [
    ["Aftershock", "Hit a wider group with each blast.", "Wider blasts"],
    ["Rapid Spores", "Fire more often.", "Faster shots"],
  ],
  [
    ["Deep Canopy", "Gain more damage per attacking type.", "More damage"],
    ["Wide Boughs", "Reach farther and speed up nearby attacks.", "Range and speed"],
  ],
  [
    ["Total Eclipse", "Make marked enemies take stronger hits.", "Stronger marks"],
    ["Nightfall", "Mark more enemies per shot.", "More targets"],
  ],
];
export const maxLevel = 6;
export const upgradeCost = (t) =>
  t.level >= maxLevel
    ? Infinity
    : Math.ceil(t.type.cost * [0, 0.75, 1.5, 2, 2.75, 3.5][t.level]);
export function upgrade(r, t, choice) {
  if (!r.towers.includes(t) || r.done || t.level >= maxLevel) return false;
  const fork = t.level === 3;
  if (fork ? !["A", "B"].includes(choice) : choice !== undefined) return false;
  const price = upgradeCost(t);
  if (r.cash < price) return false;
  if (fork) t.path = choice;
  r.cash -= price;
  t.spent += price;
  t.level++;
  return true;
}
const depth = (t) => Math.max(0, t.level - 3);
const has = (t, i, path) => t.type.i === i && t.path === path;
export function reach(t) {
  const n = depth(t);
  if (has(t, 9, "B")) return 4 + n;
  if (!t.type.range) return 0;
  return (
    t.type.range +
    (t.level - 1) * 0.65 +
    (t.path === "B" && [2, 10, 12, 14, 16, 18].includes(t.type.i) ? n * 1.5 : 0)
  );
}
export const income = (t) =>
  Math.round((40 * t.level + (t.path === "A" ? depth(t) * 45 : 0)) * bonus(t));
export const hasteAura = (t) =>
  (t.type.i === 9
    ? t.path === "B"
      ? 0.04 + 0.04 * depth(t)
      : 0
    : 0.2 + 0.05 * (t.level - 1) + (t.path === "A" ? 0.09 * depth(t) : 0)) *
  bonus(t);
export const rootTime = (t) =>
  (1.5 + 0.35 * (t.level - 1) + (t.path === "B" ? 0.43 * depth(t) : 0)) *
  bonus(t);
function profile(t) {
  const { i, dmg, rate } = t.type,
    n = depth(t),
    a = t.path === "A" ? n : 0,
    b = t.path === "B" ? n : 0;
  const x = {
    damage: dmg * (1 + 0.55 * (t.level - 1)) * bonus(t),
    delay: rate,
    range: reach(t),
  };
  switch (i) {
    case 0:
      x.damage = [0, 8, 8, 8.4, 10, 12, 15][t.level] * bonus(t);
      x.delay = (t.level >= 2 ? 0.4 : 0.5) - 0.04 * b;
      x.shots = t.level < 3 ? 1 : b === 3 ? 4 : t.level >= 5 ? 3 : 2;
      x.pierce = a ? 2 : 1;
      x.splash = a === 3 ? 1.55 : 0;
      break;
    case 1:
      x.minRange = 2;
      x.splash = 1.8 + a * 0.47;
      x.burn = a * 7 * bonus(t);
      x.clusters = 1 + b;
      break;
    case 2:
      x.duration = 2;
      x.chill = 0.3 + a * 0.1;
      x.delay -= b * 0.21;
      break;
    case 3:
      x.pierce = 4 + 2 * a;
      x.width = 0.72 + 0.32 * a;
      x.damage *= 1 + b * 0.29;
      break;
    case 4:
      x.targets = 1 + a;
      x.elite = 1 + b * 0.55;
      break;
    case 5:
      x.venom = 8 * (1 + 0.55 * (t.level - 1)) * bonus(t) * (1 + 0.46 * a);
      x.duration = 4 + a;
      x.cloud = b ? 0.95 + 0.58 * b : 0;
      break;
    case 6:
      x.duration = 4;
      x.shred = Math.min(1, 0.5 + b * 0.2);
      x.splash = a ? 1.1 + a * 0.44 : 0;
      x.elite = 1 + b * 0.6;
      break;
    case 7:
      x.targets = 4 + a;
      x.jump = 3 + a;
      x.falloff = 0.25 - b / 12;
      break;
    case 8:
      x.targets = 3 + 2 * a;
      x.root = rootTime(t);
      x.delay -= 0.55 * b;
      break;
    case 9:
      x.income = income(t);
      x.haste = hasteAura(t);
      break;
    case 10:
      x.haste = hasteAura(t);
      x.boost = b * 0.09 * bonus(t);
      break;
    case 11:
      x.damage *= 1 - n * 0.092;
      x.targets = b ? 2 + (b === 3 ? 1 : 0) : 1;
      x.peak = 2 + a * 0.31;
      x.ramp = 5 - a;
      break;
    case 12:
      x.bounty = Math.round((2 + 2 * t.level + 3 * a) * bonus(t));
      x.extra = Math.round(14 * b * bonus(t));
      break;
    case 13:
      x.interest = (0.08 + 0.02 * t.level + 0.06 * a) * bonus(t);
      x.cap = Math.round((30 + 30 * t.level + 65 * b) * bonus(t));
      break;
    case 14:
      x.extension = (1.2 + 0.3 * t.level + 0.5 * a) * bonus(t);
      x.haste = 0.045 * b * bonus(t);
      break;
    case 15:
      x.boost = (0.1 + 0.05 * t.level + 0.09 * a) * bonus(t);
      x.haste = 0.075 * b * bonus(t);
      break;
    case 16:
      x.copyRate = (0.5 + 0.1 * t.level + 0.12 * a) * bonus(t);
      x.extension = 1.5 * b;
      break;
    case 17:
      x.minRange = 4;
      x.splash = 3.5 + 0.2 * (t.level - 1) + 0.65 * a;
      x.delay -= 0.4 * b;
      x.clusters = 1;
      break;
    case 18:
      x.perType = (0.06 + 0.02 * t.level + 0.03 * a) * bonus(t);
      x.haste = 0.06 * b;
      break;
    case 19:
      x.mark = 0.25 + 0.05 * (t.level - 1) + 0.1 * a;
      x.duration = 4;
      x.targets = 1 + b;
      break;
  }
  return x;
}
export const healing = (t) => Math.round((1 + t.level) * bonus(t));
export function towerStats(t) {
  const x = profile(t),
    rows = [];
  function add(label, value, suffix = "") {
    if (value > 0) rows.push([label, value, suffix]);
  }
  add("Damage", x.damage);
  add(t.type.i === 16 ? "Copy range" : "Range", x.range);
  add("Min range", x.minRange);
  add("Fires every", x.delay, "s");
  if (x.shots > 1) add("Peas per shot", x.shots);
  if (x.pierce > 1) add(t.type.i === 0 ? "Hits per pea" : "Hits per thorn", x.pierce);
  add("Blast radius", x.splash);
  add("Burn / sec", x.burn);
  if (x.clusters > 1) add("Blasts per shot", x.clusters);
  add("Slows by", x.chill * 100, "%");
  if (x.targets > 1) add("Targets", x.targets);
  if (x.elite > 1)
    add(t.type.i === 6 ? "Beetle damage" : "Elite damage", x.elite, "×");
  add("Poison / sec", x.venom);
  if (x.chill) add("Slow lasts", x.duration, "s");
  if (x.venom) add("Poison lasts", x.duration, "s");
  if (x.shred) add("Armor loss lasts", x.duration, "s");
  if (x.mark) add("Mark lasts", x.duration, "s");
  add("Poison radius", x.cloud);
  add("Armor removed", 100 * x.shred, "%");
  add("Chain range", x.jump);
  if (t.type.i === 7) add("Last hit", x.damage * Math.max(0.25, 1 - (x.targets - 1) * x.falloff));
  add("Hold time", x.root, "s");
  add("Spores / wave", x.income);
  add("Spores / kill", x.bounty);
  add("Elite kill bonus", x.extra);
  add("Interest", 100 * x.interest, "%");
  add("Max interest", x.cap);
  add("Extra range", x.extension);
  add("Attack speed", 100 * x.haste, "%");
  if (t.type.i === 10) add("Heal / wave", healing(t));
  add("Ally damage", x.boost * 100, "%");
  add("Max hit", x.peak * x.damage);
  add("Full power in", x.ramp * 3 * x.delay, "s");
  add("Copy speed", x.copyRate * 100, "%");
  add("Damage per type", x.perType * 100, "%");
  add("Extra damage", x.mark * 100, "%");
  return rows;
}
export function wave(n, d = difficulties[0], map = maps[0], chapter = 0) {
  const armoredEvery = d.waves > 10 && n >= 5 ? 3 : 4;
  const q = [];
  for (let i = 1; i <= 5 + n; i++)
    q.push(n >= 3 && i % armoredEvery === 0 ? 1 : 0);
  // Swarms arrive in five-wave intervals. Keep the forecast and spawn queue identical.
  if (map.id === "honey") {
    const flyers = Math.ceil(n / 5) + (n % 5 === 0 ? 1 : 0);
    for (let j = 0; j < flyers; j++)
      q.splice(Math.floor(((j + 1) * (5 + n)) / (flyers + 1)) + j, 0, 3);
  }
  if (map.id === "spiderwood") {
    const interval = n % 5 === 0 ? 3 : n >= 11 ? 4 : 5;
    for (let j = 2; j < q.length; j += interval) {
      if (q[j] === 0) q[j] = 3;
      else q[j - 1] = 3;
    }
  }
  if (map.id === "picnic") {
    // Raiders arrive in pairs during each fifth-wave rush.
    for (let i = 2; i < q.length; i += n % 5 === 0 ? 6 : 5) {
      q[i] = 3;
      if (n % 5 === 0) q[i - 1] = 3;
    }
  }
  // Keep the map's special enemies and end each encounter with its usual boss.
  if (chapter === 1 && n % 2 === 0) {
    q.splice(Math.floor(q.length / 2), 0, ...Array(3 + Math.floor(n / 5)).fill(0));
  }
  if (chapter === 2 && n >= 3) {
    q.unshift(1);
    if (n % 5 === 0) q.push(1, 1);
  }
  if (n % 10 === 0) q.push(2);
  return q;
}
// Each wave owns its spawn clock, remaining enemies and income eligibility.
export function earlyBonus(r) {
  const w = r.waves.at(-1);
  if (
    !r.active ||
    r.done ||
    r.wave >= r.d.waves ||
    !w ||
    (w.number === r.wave && w.remaining * 2 > w.total)
  )
    return 0;
  // The newest wave is gone and only stragglers from older ones remain.
  if (w.number !== r.wave) return 1;
  return Math.max(
    1,
    Math.ceil(
      ((40 * w.remaining) / Math.floor(w.total / 2)) * Math.exp(-w.elapsed / 9),
    ),
  );
}
function broodSize(map, k) {
  return map.id !== "spiderwood" ? 0 : k === 3 ? 2 : k === 2 ? 6 : 0;
}
export function begin(r) {
  const bonus = earlyBonus(r);
  if (r.done || r.wave >= r.d.waves || (r.active && !bonus)) return false;
  r.cash += bonus;
  const queue = wave(++r.wave, r.d, r.map, r.chapter);
  // Count offspring up front so splitting never moves the wave bar backwards.
  const total = queue.reduce((sum, k) => sum + 1 + broodSize(r.map, k), 0);
  r.waves.push({
    number: r.wave,
    queue,
    timer: 0,
    spawned: 0,
    total,
    remaining: total,
    elapsed: 0,
    savings: r.cash,
    supports: new Set(r.towers.filter((t) => [9, 10, 13].includes(t.type.i))),
  });
  r.active = true;
  return true;
}
export function enemyStats(map, d, n, k) {
  const flying = map.id === "honey" && (k === 3 || k === 2);
  const raider = map.id === "picnic" && k === 3;
  const crown = k === 2 && map.id === "creek";
  const max = Math.ceil(
    (k === 2
      ? (260 + 64 * n) * (d.waves === 10 ? 1.15 : 1)
      : (raider ? 96 : k === 3 ? 83 : k === 1 ? (map.beetle ? 68 : 66) : 24) *
        (1 + 0.108 * (n - 1) + 0.0035 * (n - 1) ** 2)) *
      d.mob *
      map.healthScale *
      (n % 10 === 5 ? 1.06 : 1),
  );
  return {
    max,
    flying,
    crown,
    brood: broodSize(map, k),
    speed:
      [2.15, 1.48, flying ? 0.89 : 1.19, raider ? 2.42 : 2.68][k] *
      (1 + n * 0.006),
    armor:
      k === 2
        ? map.bossArmor + (crown && d.waves > 10 ? 3 : 0)
        : k === 1
          ? d.waves === 10
            ? 4
            : Math.min(11, 4 + Math.floor(n / 3))
          : 0,
  };
}
function spiderling(parent) {
  return {
    max: Math.ceil(parent.max * (parent.k === 2 ? 0.035 : 0.21)),
    speed: 3.72,
    armor: 0,
    small: true,
    brood: 0,
    k: 3,
  };
}
// Beetles and bosses. Elite damage, targeting and bounties all use this.
const elite = (b) => b.k === 1 || b.k === 2;
const leakDamage = (b) => (b.small ? 3 : [5, 10, 100, 12][b.k]);
const sporeReward = (b) => (b.small ? 1 : [4, 8, 50, 9][b.k]);

// Campaign order, then spawn order. Use the first Easy encounter as a
// consistent baseline, including offspring that are absent from the queue.
export function enemyCatalog() {
  const entries = new Map();
  const d = difficulties[0];
  for (const map of maps) {
    for (let n = 1; n <= d.waves; n++) {
      for (const k of new Set(wave(n, d, map))) {
        const name = map.enemies[k];
        if (entries.has(name)) continue;
        const stats = { k, ...enemyStats(map, d, n, k) };
        const add = (title, b) =>
          entries.set(title, {
            name: title,
            map,
            wave: n,
            ...b,
            damage: leakDamage(b),
            reward: sporeReward(b),
          });
        add(name, stats);
        if (stats.brood && !entries.has("Spiderling"))
          add("Spiderling", spiderling(stats));
      }
    }
  }
  return [...entries.values()];
}
// Use the same queue and stats as combat, including any offspring on defeat.
export function levelPreview(map, d, chapter = 0) {
  // Endless uses Medium's opening waves. Never enumerate an unbounded forecast.
  if (d === endless) return levelPreview(map, difficulties[1], chapter);
  const rows = new Map();
  let total = 0;
  function count(name, n, stats, amount = 1) {
    if (!rows.has(name)) rows.set(name, {
      name, firstWave: n, count: 0, minHp: stats.max, maxHp: stats.max,
      flying: stats.flying, small: stats.small, boss: stats.k === 2,
      armored: stats.armor > 0, brood: stats.brood, k: stats.k,
    });
    const row = rows.get(name);
    row.count += amount;
    row.minHp = Math.min(row.minHp, stats.max);
    row.maxHp = Math.max(row.maxHp, stats.max);
    total += amount;
  }
  for (let n = 1; n <= d.waves; n++) {
    for (const k of wave(n, d, map, chapter)) {
      const stats = { k, ...enemyStats(map, d, n, k) };
      count(map.enemies[k], n, stats);
      if (stats.brood) count("Spiderling", n, spiderling(stats), stats.brood);
    }
  }
  return { total, enemies: [...rows.values()] };
}
function spawn(r, k, w) {
  const n = w.number;
  const stats = enemyStats(r.map, r.d, n, k);
  const {flying,max} = stats;
  const lane =
    r.map.id === "honey"
      ? r.map.routes[Number(flying)]
      : r.map.routes[(w.spawned + n - 1) % r.map.routes.length];
  w.spawned++;
  r.bugs.push({
    ...lane.trail[0],
    lane,
    ...stats,
    lift: flying ? (k === 2 ? 2.45 : 1.85) : 0,
    k,
    wave: w,
    pending: 0,
    hp: max,
    s: 0,
    section: 0,
    start: 0,
    slow: 0,
    root: 0,
    poison: 0,
    weak: 0,
  });
}
function move(b, dt) {
  const { sections } = b.lane;
  b.s +=
    dt *
    b.speed *
    // Bosses push through roots, so a stronger chill still has to count.
    Math.min(
      b.root > 0 ? (b.k === 2 ? 0.75 : 0) : 1,
      b.slow > 0 ? 1 - b.chill / (b.k === 2 ? 1.6 : 1) : 1,
    );
  if (b.flying) {
    const cruising = b.k === 2 ? 2.45 : 1.85;
    b.lift = cruising + (9.5 - cruising) * Math.max(0, 1 - b.s / 14) ** 2;
  }
  // Distance only increases, so advance through the sampled spline once.
  while (b.section < sections.length) {
    const { a, len, dx, dz } = sections[b.section];
    const offset = b.s - b.start;
    if (offset <= len) {
      b.x = a.x + dx * offset;
      b.z = a.z + dz * offset;
      b.angle = Math.atan2(dx, dz);
      return;
    }
    b.start += len;
    b.section++;
  }
}
function damage(b, amount, ignore, amplify = true) {
  if (amplify && b.markTime > 0) amount *= 1 + b.mark;
  return Math.max(
    1,
    amount - (ignore ? 0 : b.armor * (b.weak > 0 ? b.factor : 1)),
  );
}
function hit(b, amount, ignore = false, amplify = true) {
  if (b.hp <= 0) return;
  b.hp -= damage(b, amount, ignore, amplify);
  b.flash = 0.18;
}
const available = (b) => b.hp > b.pending;
function launch(
  r,
  from,
  to,
  i,
  fx,
  impact,
  reserve = 0,
  radius = 0,
  lane = 0,
  delay = 0,
) {
  const duration = Math.min(
    0.52,
    (i === 1 || i === 17 ? 0.26 : 0.105) +
      dist(from, to) / (i === 1 ? 32 : i === 7 || i === 11 ? 90 : 41),
  );
  const shot = {
    x: from.x,
    z: from.z,
    y: from.type
      ? 1.3 + 0.11 * from.level
      : from.k != null
        ? [0.52, 0.68, 1.76, 0.65][from.k] + (from.lift || 0)
        : (from.y || 0) + 1.2,
    to,
    i,
    radius,
    lane,
    duration,
    age: -delay,
    gold: i === 0 && radius > 0,
    reserve,
    impact,
  };
  to.pending += reserve;
  r.flights.push(shot);
  fx(from, to, i, shot);
  return duration + delay;
}
const nearest = (arr, p) =>
  arr.reduce((a, b) => (!a || dist(b, p) < dist(a, p) ? b : a), null);
export function mirrorSource(r, t) {
  return nearest(r.towers.filter(a => a.type.rate && dist(a, t) <= reach(t)), t);
}
export function oakBonus(r, oak) {
  const radius = reach(oak);
  const kinds = new Set(r.towers.filter(t => t.type.rate && dist(t, oak) <= radius)
    .map(t => t.type.i));
  return kinds.size * profile(oak).perType;
}
// Only the strongest of each aura applies. Oak variety stacks with Ember Rose.
function aura(r, t) {
  let haste = 0,
    boost = 0,
    oak = 0,
    extension = 0;
  if (t.type.rate || t.type.i === 16)
    for (const a of r.towers) {
      if (
        (a.type.role !== "Support" && !has(a, 9, "B")) ||
        dist(a, t) > reach(a)
      )
        continue;
      const x = profile(a);
      if (a.type.i === 18) oak = Math.max(oak, a.variety);
      haste = Math.max(haste, x.haste || 0);
      boost = Math.max(boost, x.boost || 0);
      if (a.type.i !== 16) extension = Math.max(extension, x.extension || 0);
    }
  return { haste, boost: boost + oak, extension };
}
export function effectiveRange(r, t) {
  if (t.type.i === 16) return reach(t);
  return reach(t) + aura(r, t).extension;
}
function bounty(r, b) {
  let best = 0;
  for (const t of r.towers)
    if (t.type.i === 12 && dist(t, b) <= reach(t)) {
      const x = profile(t);
      best = Math.max(best, x.bounty + (elite(b) ? x.extra : 0));
    }
  return best;
}
function interest(r, w) {
  let best = 0;
  for (const t of w.supports)
    if (t.type.i === 13 && r.towers.includes(t)) {
      const x = profile(t);
      best = Math.max(
        best,
        Math.min(
          x.cap,
          Math.floor(Math.min(w.savings, r.cash) * x.interest + 1e-8),
        ),
      );
    }
  return best;
}
function attack(r, t, dt, fx) {
  if (t.type.i === 16) {
    const source = mirrorSource(r, t);
    if (t.source !== source) {
      t.source = source;
      t.last = null;
      t.charge = 0;
    }
    if (!source) return;
    // Reuse the donor's moves and upgrades, but keep the orchid's own clock and aim.
    const x = profile(t);
    const copy = { ...t, type: source.type, level: source.level, path: source.path,
      starCount: source.starCount, aura: { ...t.aura, extension: t.aura.extension + x.extension } };
    attack(r, copy, dt * x.copyRate, fx);
    t.cd = copy.cd;
    t.last = copy.last;
    t.charge = copy.charge;
    return;
  }
  const i = t.type.i;
  if (!t.type.rate) return;
  const { haste, boost, extension } = t.aura;
  t.cd -= dt * (1 + haste);
  if (t.cd > 0) return;
  const x = profile(t);
  const canHit = (b) => !b.flying || t.type.targets === "both";
  const targets = r.bugs.filter(
    (b) =>
      available(b) &&
      canHit(b) &&
      dist(b, t) <= x.range + extension &&
      (!x.minRange || dist(b, t) >= x.minRange),
  );
  if (!targets.length) return;
  if (has(t, 4, "B"))
    targets.sort(
      (a, b) =>
        Number(b.k === 2) - Number(a.k === 2) ||
        Number(elite(b)) - Number(elite(a)),
    );
  if (has(t, 6, "B"))
    targets.sort(
      (a, b) => Number(b.k === 1 || b.crown) - Number(a.k === 1 || a.crown),
    );
  const b =
    i === 5 ? targets.find((a) => a.poison <= 0) || targets[0] : targets[0];
  const power = x.damage * (1 + boost);
  const shoot = (a, m = 1, from = t, extra = null, lane = 0, delay = 0) => {
    const ignore = i === 6 || has(t, 3, "B");
    return launch(
      r,
      from,
      a,
      i,
      fx,
      () => {
        hit(a, power * m, ignore, i !== 19);
        extra?.();
      },
      damage(a, power * m, ignore, i !== 19),
      from === t ? x.splash : 0,
      lane,
      delay,
    );
  };
  const line = (aim, width, count) => {
    const dx = aim.x - t.x,
      dz = aim.z - t.z,
      l = Math.hypot(dx, dz) || 1;
    return targets
      .filter(
        (a) =>
          (a.x - t.x) * dx + (a.z - t.z) * dz >= 0 &&
          Math.abs(dx * (a.z - t.z) - dz * (a.x - t.x)) < width * l,
      )
      .slice(0, count);
  };
  const splash = (center, radius, factor) => {
    for (const a of r.bugs)
      if (canHit(a) && a !== center && a.hp > 0 && dist(center, a) <= radius)
        hit(a, power * factor, i === 6);
  };
  t.cd = x.delay;
  if (i === 0) {
    for (let j = 0; j < x.shots; j++) {
      const alive = targets.filter(available);
      if (!alive.length) break;
      const aim = t.path === "B" ? alive[j % alive.length] : alive[0];
      const travel = shoot(
        aim,
        1,
        t,
        x.splash ? () => splash(aim, x.splash, 0.88) : null,
        j - (x.shots - 1) / 2,
        j * 0.037,
      );
      if (x.pierce > 1) {
        const behind = line(aim, 1.1, targets.length).find(
          (a) => a !== aim && available(a) && dist(a, t) > dist(aim, t),
        );
        if (behind) shoot(behind, 0.85, aim, null, 0, travel);
      }
    }
  }
  if (i === 1 || i === 17) {
    const centers = [b];
    for (const a of targets)
      if (
        centers.length < x.clusters &&
        centers.every((c) => dist(c, a) > x.splash)
      )
        centers.push(a);
    for (const center of centers) {
      launch(
        r,
        t,
        center,
        i,
        fx,
        () => {
          for (const a of r.bugs)
            if (canHit(a) && dist(a, center) <= x.splash) {
              hit(a, power * (center === b ? 1 : 0.65));
              if (x.burn) {
                a.burn = 3;
                a.embers = x.burn;
              }
            }
        },
        0,
        x.splash,
      );
    }
  }
  if (i === 2)
    for (const a of targets) {
      shoot(a, 1, t, () => {
        a.chill = Math.max(a.slow > 0 ? a.chill : 0, x.chill);
        a.slow = x.duration;
      });
    }
  if (i === 3) for (const a of line(b, x.width, x.pierce)) shoot(a);
  if (i === 4)
    for (const a of targets.slice(0, x.targets)) shoot(a, elite(a) ? x.elite : 1);
  if (i === 5) {
    shoot(b, 1, t, () => {
      for (const a of r.bugs)
        if (canHit(a) && (a === b || (x.cloud && dist(a, b) <= x.cloud))) {
          a.venom = Math.max(a.poison > 0 ? a.venom : 0, x.venom * (1 + boost));
          a.poison = Math.max(a.poison, x.duration);
        }
    });
  }
  if (i === 6) {
    shoot(b, b.k === 1 || b.crown ? x.elite : 1, t, () => {
      b.factor = Math.min(b.weak > 0 ? b.factor : 1, 1 - x.shred);
      b.weak = x.duration;
      if (x.splash) splash(b, x.splash, 0.6);
    });
  }
  if (i === 7) {
    let from = t,
      target = b;
    let delay = 0;
    const used = new Set();
    for (let j = 0; j < x.targets && target; j++) {
      delay = shoot(
        target,
        Math.max(0.25, 1 - j * x.falloff),
        from,
        null,
        0,
        delay,
      );
      used.add(target);
      from = target;
      target = nearest(
        r.bugs.filter(
          (a) => available(a) && !used.has(a) && dist(from, a) < x.jump,
        ),
        from,
      );
    }
  }
  if (i === 8)
    for (const a of targets
      .filter((a) => !(a.rootGuard > 0))
      .slice(0, x.targets)) {
      // Even overlapping bells must leave time for forward progress.
      launch(r, t, a, i, fx, () => {
        if (a.rootGuard > 0) return;
        a.root = x.root;
        a.rootGuard = x.root + 1.25;
      });
    }
  if (i === 11) {
    if (t.last !== b) t.charge = 0;
    const multiplier =
      1 + (Math.min(3, Math.floor(t.charge / x.ramp)) * (x.peak - 1)) / 3;
    for (const a of targets.slice(0, x.targets))
      shoot(a, multiplier * (a === b ? 1 : 0.7));
    t.charge++;
  }
  if (i === 19) {
    targets.sort((a, b) => Number(a.markTime > 0) - Number(b.markTime > 0));
    for (const target of targets.slice(0, x.targets))
      shoot(target, 1, t, () => {
        if (target.markTime > 0 && target.mark > x.mark) return;
        target.mark = x.mark;
        target.markTime = x.duration;
      });
    t.last = targets[0];
  } else t.last = b;
}
export function step(r, dt, input = {}, fx = () => {}) {
  if (!r.active) return;
  for (const w of r.waves) {
    w.timer -= dt;
    if (w.queue.length && w.timer <= 0) {
      spawn(r, w.queue.shift(), w);
      w.timer = Math.max(0.36, 0.88 - w.number * 0.021);
    }
    if (w.remaining * 2 <= w.total) w.elapsed += dt;
  }
  r.hits = r.hits.filter((h) => (h.age += dt) < 0.65);
  for (const b of r.bugs) b.before = b.hp;
  r.flights = r.flights.filter((shot) => {
    shot.age += dt;
    if (shot.age < shot.duration) return true;
    const b = shot.to;
    b.pending = Math.max(0, b.pending - shot.reserve);
    if (!b.gone || shot.radius) {
      shot.impact();
      fx(null, b, shot.i, shot);
    }
    return false;
  });
  for (const t of r.towers) if (t.type.i === 18) t.variety = oakBonus(r, t);
  for (const t of r.towers) if (t.type.rate || t.type.i === 16) t.aura = aura(r, t);
  for (const b of r.bugs) {
    if (b.burn > 0) b.hp -= b.embers * dt;
    if (b.poison > 0) b.hp -= b.venom * dt;
    for (const key of [
      "rootGuard",
      "markTime",
      "burn",
      "poison",
      "root",
      "slow",
      "weak",
      "flash",
    ])
      b[key] = (b[key] || 0) - dt;
    if (b.hp > 0) {
      const rush = b.k !== 1 && inJam(b, r.map);
      move(b, dt * (rush ? 1.5 : 1));
    }
  }
  r.bugs.sort((a, b) => a.lane.length - a.s - (b.lane.length - b.s));
  r.staff -= dt;
  if (input.fire && input.aim && r.staff <= 0) {
    const b = nearest(
      r.bugs.filter((a) => available(a) && dist(a, input.player) < 9),
      input.aim,
    );
    if (b) {
      launch(r, input.player, b, 12, fx, () => hit(b, 12, false, false), damage(b, 12, false, false));
      r.staff = 0.42;
    }
  }
  for (const t of r.towers) {
    attack(r, t, dt, fx);
  }

  const hatchlings = [];
  r.bugs = r.bugs.filter((b) => {
    const lost = b.before - Math.max(0, b.hp);
    if (lost > 0) {
      b.chip = Math.max(b.chip || 0, b.before);
      b.damage = (b.damage || 0) + lost;
      if (b.hp <= 0 || lost >= 1 || b.damage >= 4) {
        r.hits.push({
          x: b.x,
          z: b.z,
          k: b.k,
          lift: b.lift,
          small: b.small,
          age: 0,
          damage: Math.round(b.damage),
          dead: b.hp <= 0,
        });
        b.damage = 0;
      }
    }
    if (b.flash <= 0) b.chip = Math.max(b.hp, (b.chip || 0) - dt * b.max * 1.6);
    if (b.hp > 0 && b.s < b.lane.length) return true;
    b.gone = true;
    b.wave.remaining--;
    if (b.hp <= 0) {
      r.cash += sporeReward(b) + (b.small ? 0 : bounty(r, b));
      for (let j = 0; j < b.brood; j++) {
        const hatchling = spiderling(b);
        // Re-sample from distance so a brood can straddle a bend.
        const child = {
          ...hatchling,
          wave: b.wave,
          lane: b.lane,
          hp: hatchling.max,
          s: Math.max(0, Math.min(b.lane.length - 0.01, b.s) - j * 0.84),
          section: 0,
          start: 0,

          lift: 0,
          pending: 0,
          slow: 0,
          root: 0,
          poison: 0,
          weak: 0,
        };
        move(child, 0);
        hatchlings.push(child);
      }
    } else {
      b.wave.remaining -= b.brood || 0;
      r.hp = Math.max(0, r.hp - leakDamage(b));
    }
    return false;
  });
  r.bugs.push(...hatchlings);
  if (!r.hp) {
    r.done = "Defeat";
    r.active = false;
    return;
  }
  r.waves = r.waves.filter((w) => {
    if (w.remaining) return true;
    r.cleared++;
    r.cash +=
      55 +
      interest(r, w) +
      r.towers.reduce(
        (v, t) => v + (t.type.i === 9 && w.supports.has(t) ? income(t) : 0),
        0,
      );
    const heal = Math.max(
      0,
      ...r.towers
        .filter((t) => t.type.i === 10 && w.supports.has(t))
        .map(healing),
    );
    if (heal && r.hp < r.d.hp) r.hp = Math.min(r.d.hp, r.hp + heal);
    r.earned += r.payout.waveCoins;
    if (w.number % 5 === 0) r.diamonds += 1;
    return false;
  });
  if (!r.waves.length) {
    r.active = false;
    if (r.wave === r.d.waves) {
      r.done = "Victory";
      r.diamonds += r.d.reward;
      r.earned += r.payout.winCoins;
    } else begin(r);
  }
}
