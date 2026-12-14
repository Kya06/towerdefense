export const entrance = { x: 0, z: 11.5 };
export const villageBounds = { x: 56, z: 46 };
export const plaza = { x: 0, z: 6, radius: 15.5 };
// Each stall faces the sundial. Use the same axis for doors, rings and arrivals.
export function inFront(site, distance) {
  return {
    x: site.x + Math.sin(site.angle) * distance,
    z: site.z + Math.cos(site.angle) * distance,
  };
}
function marketSite(angle) {
  return { angle, ...inFront({ ...plaza, angle }, -plaza.radius) };
}
export const sites = [
  {
    id: "shop",
    name: "Tower shop",
    sign: "Shop",
    ...marketSite(0.96),
    model: "Workshop",
    scale: 1.42,
    offset: 4.98,
    radius: 4.1,
  },
  {
    id: "map",
    name: "Play Game",
    ...marketSite(0),
    model: "Gate",
    scale: 2.2,
    offset: 3.65,
    radius: 5.5,
  },
  {
    id: "quests",
    name: "Daily quests",
    sign: "Quests",
    ...marketSite(1.34),
    model: "Noticeboard",
    scale: 1.42,
    offset: 1.4,
    radius: 1.24,
  },
  {
    id: "hats",
    name: "Acorn Atelier",
    sign: "Hats",
    ...marketSite(1.82),
    model: "HatHouse",
    scale: 1.55,
    offset: 5.35,
    radius: 4.6,
  },
  {
    id: "trails",
    name: "Wisp Works",
    sign: "Trails",
    ...marketSite(-1.82),
    model: "WispHouse",
    scale: 1.55,
    offset: 5.35,
    radius: 4.6,
  },
  {
    id: "catalog",
    name: "Enemy catalog",
    sign: "Catalog",
    ...marketSite(-0.96),
    model: "BugLibrary",
    scale: 1.32,
    offset: 4.65,
    radius: 3.9,
  },
];
// Leave space between the ring and the doorway collider.
export const circleRadius = 1.55;
const gate = sites.find((site) => site.id === "map");
const padScale = 1.65;
export const portalStone = {
  id: gate.id,
  ...inFront(gate, -0.55),
  angle: gate.angle,
  scale: padScale,
  radius: 1.86 * padScale,
  edge: 2.13 * padScale,
  height: 0.269 * padScale - 0.08,
};
export const circles = sites.map((site) =>
  site === gate
    ? portalStone
    : { id: site.id, ...inFront(site, 1.05), radius: circleRadius },
);
export const springs = [
  { x: -22, z: 5 },
  { x: 19, z: 2 },
  { x: 0, z: -39 },
  { x: -35, z: 27 },
  { x: 35, z: 27 },
];
export const buttons = [
  { x: -9, z: 3 },
  { ...springs[1], high: true },
  inFront(sites[3], 2.9),
  inFront(sites[4], 2.9),
  { ...springs[2], high: true },
];
export const stock = {
  hats: [
    ["Guardian", "Classic cap", 0],
    ["Acorn", "Acorn beret", 20],
    ["Bluebell", "Bluebell bonnet", 45],
    ["Frog", "Pocket frog", 70],
  ],
  trails: [
    ["none", "No trail", 0],
    ["#ffb32f", "Honey sparks", 15],
    ["#54fff4", "Moon mist", 35],
    ["#ff65bf", "Rose dust", 50],
  ],
};
export function dress(profile, kind, index) {
  const item = stock[kind]?.[index];
  if (!item) return false;
  const [id, , price] = item;
  if (!profile.wardrobe.includes(id)) {
    if (price > profile.coins) return false;
    profile.wardrobe.push(id);
    profile.coins -= price;
  }
  profile[kind] = id;
  return true;
}
export function questCountdown(now = new Date()) {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const seconds = Math.ceil((midnight - now) / 1000);
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}
export function refresh(profile, now = new Date()) {
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
  if (profile.daily?.date === date) return false;
  profile.daily = {
    date,
    buttons: [],
    waves: 0,
    fern: 0,
    upgrades: 0,
    claimed: [],
    variant: now.getDate() % 2,
  };
  return true;
}
export function quests(day) {
  return [
    [
      "Lost buttons",
      "Find the five glowing gold buttons in the village.",
      day.buttons.length,
      5,
      25,
    ],
    ["Forest patrol", "Clear waves on any difficulty.", day.waves, 3, 15],
    day.variant
      ? [
          "Gentle gardener",
          "Clear waves with at least one Frost Fern planted.",
          day.fern,
          5,
          25,
        ]
      : ["Helping hand", "Upgrade towers on any map.", day.upgrades, 3, 20],
  ];
}
export function claim(profile, i) {
  const d = profile.daily,
    q = quests(d)[i];
  if (!q || d.claimed.includes(i) || q[2] < q[3]) return false;
  profile.coins += q[4];
  profile.diamonds++;
  d.claimed.push(i);
  return true;
}
export const oak = { x: 0, z: -25, radius: 10 };
export const barriers = [
  oak,
  ...sites.map((a) => ({
    ...inFront(a, -a.offset),
    radius: a.radius,
  })),
];
