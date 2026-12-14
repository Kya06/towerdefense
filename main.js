import picnicArt from "./picnic.svg";
import spiderArt from "./spiderwood.svg";
import honeyArt from "./honeycomb-hills.svg";
import { combat, chime } from "./sound.js";
import "./style.css";
import { move, resetJump, jump, spring as launch } from "./movement.js";
import "./forest-ui.css";
import meadowArt from "./sunny-meadows.svg";
import creekArt from "./pebble-creek.svg";
import {
  sites,
  entrance,
  inFront,
  circles,
  buttons,
  springs,
  stock,
  dress,
  questCountdown,
  refresh,
  quests,
  claim,
} from "./hub.js";

import {
  Bomb,
  Bug,
  HeartPulse,
  ArrowLeft,
  Lock,
  Swords,
  ArrowBigRight,
  Crosshair,
  Timer,
  ChevronsRight,
  Waves,
  Flame,
  Snowflake,
  Focus,
  Crown,
  Shield,
  Droplets,
  Cloud,
  Zap,
  Leaf,
  Gauge,
  Moon,
  Sprout,
  Settings,
  Store,
  Play,
  MapPin,
  X,
  Heart,
  Pause,
  Star,
  Check,
  ChevronRight,
  ScrollText,
  Sparkles,
  Shirt,
  Compass,
  FastForward,
  House,
  Plus,
  Backpack,
  Trash2,
  Sun,
} from "lucide";
import raw from "./towers.csv?raw";
import * as game from "./game.js";
import * as view from "./view.js";
const $ = (s) => document.querySelector(s);
const hud = $("#hud"),
  overlay = $("#overlay"),
  labels = $("#labels"),
  canvas = $("canvas"),
  meters = $("#meters");
const types = game.catalog(raw),
  shopOrder = [...types].sort((a, b) => a.requiredStars - b.requiredStars),
  key = "sporebound-v1";
const opened = game.openSave(() => localStorage, key);
let profile = opened.profile,
  persist = opened.writable;
const saveNote = {
  restored: "Save damaged. Your last backup was restored.",
  reset: "Save damaged. A new one was started.",
}[opened.status];
function save() {
  // Never replace a damaged save that could not be copied first.
  if (!opened.writable) return;
  try {
    localStorage.setItem(key, JSON.stringify(profile));
  } catch {
    persist = false;
    notify("Progress saves for this session only");
  }
}
let timeout;
function notify(text, value) {
  $("#notice").textContent = text;
  if (value) {
    const stat = document.createElement("b");
    stat.textContent = value;
    $("#notice").append(stat);
  }
  clearTimeout(timeout);
  timeout = setTimeout(() => ($("#notice").textContent = ""), 2400);
}
function sound(f = 560, d = 0.08) {
  if (profile.sound) chime(f, d);
}
const svg = (icon) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">' +
  icon
    .map(
      ([tag, props]) =>
        "<" +
        tag +
        " " +
        Object.entries(props)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
const btn = (action, text, cls = "", title = "", disabled = false) =>
  '<button data-action="' +
  action +
  '" class="' +
  cls +
  '" ' +
  (title ? 'aria-label="' + title + '" title="' + title + '"' : "") +
  (disabled ? " disabled" : "") +
  ">" +
  text +
  "</button>";
const chip = (v, c = "") => '<span class="chip ' + c + '">' + v + "</span>";
const coin =
  '<svg class="currency" role="img" aria-label="Coins" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#c47b26" stroke="#ffe199"/><circle cx="12" cy="11" r="9" fill="#ffc44b" stroke="#fff1a7"/><path fill="#ac601d" d="M12 3.8 14.4 9 20 11 14.4 13 12 18.2 9.6 13 4 11 9.6 9Z"/></svg>';
const diamond =
  '<svg class="currency" role="img" aria-label="Diamonds" viewBox="0 0 24 24"><path d="M1 9 6 3H18L23 9 12 22Z" fill="#5ed7ff" stroke="#d0ffff"/><path fill="#3281da" d="M1 9H8L12 22ZM23 9H16L12 22Z"/><path fill="#efffff" d="M6 3H18L16 9 12 4 8 9Z"/><path fill="#b5faff" d="M8 9H16L12 22Z"/></svg>';
const rewards = (c, d, showEmpty = true) =>
  '<span class="purse"><span>' +
  coin +
  c +
  "</span>" +
  (d || showEmpty ? "<span>" + diamond + d + "</span>" : "") +
  "</span>";
const starTotal = game.maxStars();
const starText = (n) => n + (n === 1 ? " star" : " stars");
const walletContents = () =>
  rewards(profile.coins, profile.diamonds) +
  '<span class="campaignGold" title="Campaign stars">★ ' +
  game.campaignStars(profile) +
  "</span>";
const wallet = () => chip(walletContents(), "money");
const portrait = (name) =>
  '<img draggable="false" alt="" src="' + view.portraits[name] + '">';
const roleIcons = {
  Shooter: Crosshair,
  Effect: Sparkles,
  Splash: Bomb,
  Farm: Sprout,
  Support: HeartPulse,
};
function role(t, compact = false) {
  return (
    '<span class="towerRole" data-role="' +
    t.role +
    '" title="' +
    t.role +
    '" aria-label="' +
    t.role +
    '">' +
    svg(roleIcons[t.role]) +
    (compact
      ? ""
      : t.role +
        (t.targets === "both"
          ? " / Air + ground"
          : t.targets === "ground"
            ? " / Ground"
            : "")) +
    "</span>"
  );
}
const siteIcons = [Store, Sun, ScrollText, Shirt, Sparkles, Bug];
let pitch = 0,
  lastQuestSecond = 0,
  touching = null;
function renew() {
  if (refresh(profile)) {
    save();
    if (!r) updateQuests();
  }
}
function updateQuests() {
  const side = $("#questSide");
  if (!side) return;
  const closed = profile.questsClosed ?? innerWidth <= 720;
  const toggle = side.querySelector("button");
  toggle.setAttribute("aria-expanded", String(!closed));
  toggle.setAttribute(
    "aria-label",
    closed ? "Show daily quests" : "Hide daily quests",
  );
  toggle.title = toggle.getAttribute("aria-label") + " (J)";
  const list = side.querySelector("#questList");
  list.hidden = closed;
  if (closed) return;
  const day = profile.daily;
  const tasks = quests(day)
    .map(([name, desc, count, target, amount], i) => {
      const done = day.claimed.includes(i),
        ready = count >= target;
      const reward = done
        ? svg(Check) + " Claimed"
        : ready
          ? btn(
              "claim:" + i,
              "Claim " + rewards(amount, 1),
              "claimQuest",
              "Claim " + name + " reward",
            )
          : rewards(amount, 1);
      return (
        "<section><div><b>" +
        name +
        "</b><span>" +
        Math.min(target, count) +
        " / " +
        target +
        "</span></div><p>" +
        desc +
        "</p>" +
        '<div><progress aria-label="' +
        name +
        '" value="' +
        Math.min(count, target) +
        '" max="' +
        target +
        '"></progress><span>' +
        reward +
        "</span></div></section>"
      );
    })
    .join("");
  list.innerHTML =
    "<h2>Daily quests</h2>" +
    tasks +
    '<footer>Resets in <span role="timer">' +
    questCountdown() +
    "</span></footer>";
}
function boutique(kind) {
  const hats = kind === "hats";
  const rows = stock[kind]
    .map(([id, name, cost], i) => {
      const active = profile[kind] === id,
        owned = profile.wardrobe.includes(id);
      return (
        '<div class="task">' +
        (hats
          ? portrait(id)
          : '<span class="swatch" style="--dye:' +
            (i ? id : "#b3ac95") +
            '">' +
            svg(Sparkles) +
            "</span>") +
        "<h3>" +
        name +
        "</h3>" +
        btn(
          kind + "Item:" + i,
          active
            ? svg(Check) + " Wearing"
            : owned
              ? "Wear"
              : "Buy " + coin + cost,
          active ? "green" : owned ? "" : "yellow",
          "",
          active || (!owned && profile.coins < cost),
        ) +
        "</div>"
      );
    })
    .join("");
  dialog(
    kind,
    hats ? "Acorn Atelier" : "Wisp Works",
    "<p>" +
      (hats
        ? "Choose a hat for your guardian."
        : "Leave a trail of light as you move.") +
      " Purchases are permanent and cosmetic.</p>" +
      rows +
      '<div class="actions">' +
      btn("guide", svg(Compass) + " Village guide") +
      btn("quests", "Earn coins", "green") +
      "</div>",
  );
}
const enemies = game.enemyCatalog();
function catalog() {
  const list = enemies
    .map((enemy, i) =>
      btn(
        "enemy:" + i,
        portrait(enemy.name + " head") + enemy.name,
        enemy.small ? "enemyChoice small" : "enemyChoice",
        enemy.name,
      ),
    )
    .join("");
  dialog(
    "catalog",
    "Enemy catalog",
    '<div class="fieldGuide"><div class="enemyList" role="group" aria-label="Enemies">' +
      list +
      '</div><div class="enemyPage" aria-live="polite"></div></div>',
  );
  inspectEnemy(0);
}
function inspectEnemy(index) {
  const e = enemies[index];
  if (!e) return;
  for (const button of overlay.querySelectorAll(".enemyChoice"))
    button.setAttribute(
      "aria-pressed",
      button.dataset.action === "enemy:" + index,
    );
  const behavior = e.small
    ? "Hatches from a defeated Dusk Spider or Broodmother."
    : e.brood
      ? `Releases ${e.brood} spiderlings when defeated.`
      : e.flying
        ? "Flies over the ground path. Use towers that can hit air targets."
        : e.map.jam
          ? "Moves 50% faster in jam."
          : e.k === 2
            ? "Resists slows and keeps moving through roots."
            : e.armor
              ? "Armor reduces damage from each hit."
              : "Follows the ground path to the Heartshroom.";
  const stats = [
    ["Health", e.max],
    ["Armor", e.armor],
    ["Speed", e.speed.toFixed(2) + " m/s"],
    ["Damage", e.damage],
    ["Spores", e.reward],
    ["Target", e.flying ? "Air" : "Ground"],
  ]
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join("");
  overlay.querySelector(".enemyPage").innerHTML =
    `<div class="enemyPortrait ${e.small ? "small" : ""}">${portrait(e.name)}</div>
     <h3>${e.name}</h3>
     <p>First seen in <strong>${e.map.name}</strong></p>
     <p>Level ${game.maps.indexOf(e.map) + 1}, Wave ${e.wave} on ${game.difficulties[0].name}</p>
     <dl>${stats}</dl><p>${behavior}</p>`;
}
function guide() {
  const entries = sites
    .map((a, i) =>
      btn(
        "visit:" + i,
        svg(siteIcons[i]) +
          a.name +
          "<small>" +
          Math.round(game.dist(p, a)) +
          " m</small>" +
          svg(ChevronRight),
        "destination",
      ),
    )
    .join("");
  dialog(
    "guide",
    "Village guide",
    '<p>Step onto a glowing circle to visit a stall. Follow the outer trail through the giant pot and past the watering can.</p><div class="places">' +
      entries +
      '</div><div class="actions">' +
      btn("home", "Village entrance") +
      btn("quests", "Daily quests", "yellow") +
      "</div>",
  );
}
function visit(a) {
  activeCircle = null;
  Object.assign(p, a ? inFront(a, 2.9) : entrance);
  resetJump(p);
  yaw = a?.angle ?? 0;
  pitch = a?.id === "map" ? -0.15 : 0;
  zoom = a?.id === "map" ? 1.4 : a ? 1 : 1.3;
  p.angle = Math.PI + yaw;
  close();
}
let p,
  r,
  mode,
  selectedMap = game.maps[0],
  selectedChapter = 0,
  selectedDifficulty = 0,
  chosen = 0,
  placing = null,
  inspect = null,
  fast = 1,
  yaw = 0,
  zoom = 1;
let pointer = { x: innerWidth / 2, y: innerHeight / 2 },
  drag,
  // Pointer that is casting, so lifting another finger leaves it alone.
  firing = null,
  goal,
  stick,
  joy = { x: 0, z: 0 },
  elapsed = 0;
// Choose the action from the layout, but match releases by physical key.
// The reported letter can change during a press (e.g. a layout switch).
const held = new Map();
const physicalKey = (e) => e.code || e.key.toLowerCase();
const movingByKey = () => [...held.values()].some((key) => key !== "shift");
function start(d) {
  activeCircle = returnTo = null;
  r = d ? game.run(d, profile.stars, selectedMap, selectedChapter) : null;
  p = {
    x: d ? r.map.spawn.x : entrance.x,
    y: 0,
    z: d ? r.map.spawn.z : entrance.z,
    angle: Math.PI + (d ? r.map.yaw : 0),
    vy: 0,
  };
  resetJump(p);
  dismissTower();
  placing = goal = null;
  fast = 1;
  zoom = d ? 1 : 1.3;
  yaw = d ? r.map.yaw : 0;
  document.title = "Sporebound — " + (d ? r.map.name : "Mushroom Village");

  pitch = 0;
  renew();
  view.setup(!!r, profile, r?.map);
  if (r) r.terrain = view.terrain;
  close();
}
// Redraws replace buttons. Put keyboard focus back on the same action so the
// next Enter cannot fall through to a game shortcut.
function keepFocus(draw) {
  const el = document.activeElement,
    root = el?.closest?.("#hud, #towerPanel, #overlay"),
    id = el?.dataset?.action;
  draw();
  if (!root || !id || el.isConnected) return;
  const again = root.querySelector(
    '[data-action="' + id + '"]:not([hidden], :disabled)',
  );
  if (again) again.focus({ preventScroll: true });
  else if (document.activeElement === document.body)
    (root === towerPanel
      ? towerPanel.querySelector("button") || hud.querySelector(".slot")
      : overlay.querySelector(".panel")
    )?.focus({ preventScroll: true });
}
let returnTo = null;
function clearInput() {
  held.clear();
  if (p) {
    p.jumping = false;
    p.buffer = 0;
  }
  drag = stick = goal = touching = firing = null;
  joy = { x: 0, z: 0 };
}
function close() {
  mode = "";
  overlay.innerHTML = "";
  clearInput();
  hud.inert = false;
  renderHUD();
  if (returnTo)
    hud
      .querySelector('[data-action="' + returnTo + '"]')
      ?.focus({ preventScroll: true });
  returnTo = null;
}
function dialog(id, title, content, wide = false, canClose = true) {
  if (!mode) {
    $("#notice").textContent = "";
    const el = document.activeElement;
    returnTo = hud.contains(el) ? el.dataset.action : null;
  }
  hud.inert = true;
  hideTip();
  dismissTower();
  mode = id;
  clearInput();
  overlay.dataset.page = id;
  overlay.innerHTML =
    '<section role="dialog" aria-modal="true" tabindex="-1" aria-label="' +
    title +
    '" class="panel ' +
    (wide ? "wide" : "") +
    '"><div class="heads">' +
    (id === "map" ? btn("map", svg(ArrowLeft) + "Back", "levelBack", "Back to maps") : "") +
    (id === "map"
      ? `<div class="levelTitle"><h2>${title}</h2><div class="levelStars">${starProgress(selectedMap)}</div></div>`
      : `<h2>${title}</h2>`) +
    '<div class="row">' +
    (["shop", "hats", "trails"].includes(id) ? wallet() : "") +
    (canClose ? btn("close", svg(X), "icon", "Close") : "") +
    "</div></div>" +
    content +
    "</section>";
  // Start on the panel so a held jump or wave key cannot press a button.
  overlay.querySelector(".panel").focus({ preventScroll: true });
}
const trait = (t) =>
  ({
    8: "root duration",
    9: "spore yield",
    10: "attack speed",
    12: "kill rewards",
    13: "interest and cap",
    14: "range bonus",
    15: "ally damage",
    16: "copy speed",
    18: "damage per type",
  })[t.i] ?? "damage";
function starRow(n, empty = false) {
  return (
    '<span class="starRow" aria-label="' +
    n +
    ' of 3 ranks">' +
    "◆".repeat(n) +
    (empty ? "<i>" + "◇".repeat(3 - n) + "</i>" : "") +
    "</span>"
  );
}
function starShop(t) {
  const count = profile.stars[t.id] ?? 0,
    price = game.starCosts[count];
  return (
    '<div class="starShop"><div class="rankLine">' +
    starRow(count, true) +
    (count
      ? "<span>" + trait(t) + " <b>+" + game.starBoost[count] + "%</b></span>"
      : "") +
    "</div>" +
    (price
      ? btn(
          "addStar",
          "Rank up " + diamond + price,
          "addStar",
          "Rank up for " + price + " diamonds",
          profile.diamonds < price,
        )
      : "Max rank") +
    "</div>"
  );
}

function shopStatus(t, locked) {
  if (locked)
    return (
      '<span class="starGate" aria-hidden="true">★ <b>' +
      t.requiredStars +
      "</b></span>"
    );
  const equipped = profile.deck.includes(t.i);
  return (
    (equipped
      ? svg(Check) + " Equipped"
      : profile.owned.includes(t.i)
        ? "Owned"
        : coin + t.price) +
    (profile.stars[t.id] ? starRow(profile.stars[t.id]) : "")
  );
}
let shopLevel = game.maxLevel,
  shopPath = "A";
function previewShopTower() {
  const t = types[chosen];
  const details = overlay.querySelector(".details");
  const path = shopLevel >= 4 ? shopPath : undefined;
  const unit = {
    type: t,
    starCount: profile.stars[t.id] ?? 0,
    level: shopLevel,
    path,
  };
  const image = details.querySelector(".specimen");
  image.src = view.portraits[view.form(t, shopLevel, path)];
  image.alt = t.name + " level " + shopLevel;
  for (const button of details.querySelectorAll(".shopLevels button")) {
    button.setAttribute(
      "aria-pressed",
      button.dataset.action === "previewLevel:" + shopLevel,
    );
  }
  const paths = details.querySelector(".shopPaths");
  paths.hidden = !path;
  for (const [j, button] of [...paths.children].entries()) {
    button.textContent = game.paths[t.i][j][0];
    button.setAttribute(
      "aria-pressed",
      button.dataset.action === "previewPath:" + path,
    );
  }
  const descriptions = shopDescriptions[t.id];
  details.querySelector(".shopDescription").textContent =
    descriptions[path === "A" ? 1 : path === "B" ? 2 : 0];
  details.querySelector(".shopValues").innerHTML = statRows(unit, false, true);
}
function shopMenu(i = chosen) {
  const changed = chosen !== i;
  if (changed || mode !== "shop") {
    shopLevel = game.maxLevel;
    shopPath = "A";
  }
  chosen = i;
  const t = types[i],
    owned = profile.owned.includes(i),
    equipped = profile.deck.includes(i);
  const stars = game.campaignStars(profile);
  const locked = (tower) =>
    !profile.owned.includes(tower.i) && stars < tower.requiredStars;
  // Keep the dialog, focus targets and grid scroll position alive between choices.
  if (mode !== "shop") {
    const cards = shopOrder
      .map((a) =>
        btn(
          "choose:" + a.i,
          role(a, true) +
            portrait(view.form(a, game.maxLevel, "A")) +
            a.name +
            "<small></small>",
          locked(a) ? "card starLocked" : "card",
          a.name +
            ", " +
            a.role +
            (locked(a) ? ", requires " + starText(a.requiredStars) : ""),
        ),
      )
      .join("");
    const levels = Array.from({ length: game.maxLevel }, (_, index) =>
      btn(
        "previewLevel:" + (index + 1),
        String(index + 1),
        "",
        "Preview level " + (index + 1),
      ),
    ).join("");
    dialog(
      "shop",
      "Tower shop",
      '<p>Equipped <strong class="deckTotal"><span class="deckCount"></span>/5</strong></p>' +
        '<div class="shopSpread"><div class="grid">' +
        cards +
        `</div><div class="details"><div class="shopStats">
          <div class="shopIdentity"><img class="specimen" alt=""><div><h3></h3><div class="shopRole"></div></div></div>
          <p class="shopDescription" aria-live="polite"></p>
          <div class="shopLevels" role="group" aria-label="Preview level"><span>Level</span>${levels}</div>
          <div class="shopPaths" role="group" aria-label="Preview upgrade path">${btn("previewPath:A", "")}${btn("previewPath:B", "")}</div>
          <div class="shopValues" aria-live="polite"></div>
        </div><div class="shopActions"></div></div></div>`,
      true,
    );
  }
  const grid = overlay.querySelector(".shopSpread .grid");
  for (const [index, a] of shopOrder.entries()) {
    const card = grid.children[index],
      selected = a.i === i;
    card.classList.toggle("selected", selected);
    card.setAttribute("aria-pressed", selected);
    if (!card.querySelector("small").hasChildNodes() || selected) {
      card.classList.toggle("pick", profile.deck.includes(a.i));
      card.querySelector("small").innerHTML = shopStatus(a, locked(a));
    }
  }
  overlay.querySelector(".deckCount").textContent = profile.deck.length;
  const money = overlay.querySelector(".heads .money");
  const balance = profile.coins + "/" + profile.diamonds;
  if (money.dataset.balance !== balance) {
    money.innerHTML = walletContents();
    money.dataset.balance = balance;
  }
  const details = overlay.querySelector(".details");
  if (changed) details.scrollTop = 0;
  details.querySelector("h3").textContent = t.name;
  details.querySelector(".shopRole").innerHTML = role(t);
  details.querySelector(".skinToggle")?.remove();
  if (owned && stars >= t.skinStars) {
    details.querySelector(".shopRole").insertAdjacentHTML("afterend",
      btn("skin", profile.skins[t.id] ? "Use original" : "Use Starlight", "skinToggle"));
  }
  previewShopTower();
  const action = owned
    ? btn(
        "equip",
        equipped ? "Unequip" : "Equip",
        equipped ? "yellow" : "green",
      )
    : btn(
        "buy",
        locked(t)
          ? svg(Lock) +
              '<span class="campaignGold">★ ' +
              t.requiredStars +
              "</span>"
          : "Buy " + coin + t.price,
        locked(t) ? "starRequired" : "yellow",
        locked(t)
          ? "Requires " + starText(t.requiredStars)
          : "Buy for " + t.price + " coins",
        locked(t) || profile.coins < t.price,
      );
  details.querySelector(".shopActions").innerHTML =
    (owned ? starShop(t) : "") + action;
}
function routeArt(map) {
  const water =
    map.id === "creek"
      ? '<polyline stroke="#46bfd8" stroke-width="29" fill="none" points="' +
        Array.from(
          { length: 85 },
          (_, j) => game.riverX(j - 42) + "," + (j - 42),
        ).join(" ") +
        '"/>'
      : "";
  return (
    water +
    map.routes
      .map(
        ({ trail }, i) =>
          "<polyline " +
          (map.id === "honey" && i
            ? 'stroke-dasharray="2 2" style="stroke:#e79dff" '
            : "") +
          'points="' +
          trail.map((a) => a.x + "," + a.z).join(" ") +
          '" stroke="#f7cc85" stroke-linejoin="round" stroke-width="2.55" fill="none"/><circle cx="' +
          trail[0].x +
          '" cy="' +
          trail[0].z +
          '" r="2.7" fill="#db74ff"/>',
      )
      .join("") +
    '<path fill="#ff756b" transform="translate(' +
    map.end.x +
    " " +
    map.end.z +
    ') scale(2)" d="M0 2C-6 -2 0 -3 0 -1C0 -3 6 -2 0 2"/>'
  );
}
const mapArt = {
  meadow: meadowArt,
  creek: creekArt,
  honey: honeyArt,
  spiderwood: spiderArt,
  picnic: picnicArt,
};
function starProgress(map) {
  const earned = game.progress(profile, map).medals;
  const maximum = game.maxStars(map);
  return `<span class="starProgress" role="img" aria-label="${earned} of ${maximum} stars">${svg(Star)}${earned}/${maximum}</span>`;
}
function rewardAt(n) {
  const tower = types.find(t => t.requiredStars === n);
  if (tower) return `Shop access <b>${tower.name}</b> ${coin}${tower.price}`;
  const skin = types.find(t => t.skinStars === n);
  if (skin) return `Starlight skin <b>${skin.name}</b>`;
  if (n === game.endlessStars) return "<b>Endless mode</b> on every map";
  return `Village <b>${game.decorations[n]}</b>`;
}
function rewardList() {
  const stars = game.campaignStars(profile);
  dialog("rewards", "Star rewards",
    '<p>Earn one star for each first clear. Choose skins in the tower shop. Decorations appear in the village automatically.</p>' +
    '<ol class="rewardList">' + Array.from({length: starTotal}, (_, i) =>
      `<li class="${i < stars ? "earned" : ""}"><span>${i + 1} ★</span><div>${rewardAt(i + 1)}</div>${i < stars ? svg(Check) : ""}</li>`
    ).join("") + '</ol>' + btn("map", "Back to maps"));
  overlay.querySelectorAll(".rewardList li")[Math.min(stars, starTotal - 1)].scrollIntoView({block:"center"});
}
function difficultyStars(map, chapter) {
  return game.difficulties.map((d, i) => {
    const earned = profile.medals.includes(game.medalId(map, i, chapter));
    const label = d.name + (earned ? " completed" : " not completed");
    return `<span class="difficultyStar${earned ? " earned" : ""}" data-difficulty="${i}" role="img" aria-label="${label}" title="${label}">${svg(Star)}</span>`;
  }).join("");
}
function playMenu() {
  const returning = mode === "map";
  const total = game.progress(profile);
  const choices = game.maps
    .map((map, i) => {
      const p = game.progress(profile, map);
      const open = game.unlocked(profile, map);
      const remaining = map.requiredStars - total.medals;
      const needed = remaining === 1 ? "1 more star" : remaining + " more stars";
      const progress = open ? starProgress(map) : svg(Lock) + needed;
      const label = open
        ? map.caption +
          ", " +
          p.medals + " of " + game.maxStars(map) + " stars"
        : "Locked, " + needed;
      return btn(
        "level:" + i,
        '<img class="mapSketch" alt="" src="' +
          mapArt[map.id] +
          '"><b>' +
          map.name +
          "</b><small>" +
          progress +
          "</small>",
        "mapChoice " + map.id,
        map.name + ", " + label,
        !open,
      );
    })
    .join("");
  dialog(
    "maps",
    "Forest map",
    '<div class="mapList">' +
      choices +
      '</div><div class="trailTotals">Campaign ' + starProgress() + btn("rewards", "Rewards") + "</div>",
  );
  if (returning)
    overlay
      .querySelector(
        '[data-action="level:' + game.maps.indexOf(selectedMap) + '"]',
      )
      .focus();
}
function difficulty(map) {
  selectedMap = map;
  selectedChapter = 0;
  const chapters = map.chapters.map((name, c) => {
    const wins = game.difficulties.filter((_, i) =>
      profile.medals.includes(game.medalId(map, i, c))).map(d => d.name);
    return btn("chapter:" + c,
      `<span class="chapterLabel">Chapter ${c + 1}${svg(Leaf)}</span><b>${name}</b><small>${difficultyStars(map, c)}</small>`,
      "chapterChoice", `Chapter ${c + 1}, ${name}, ${wins.length ? wins.join(", ") + " cleared" : "no clears"}`);
  }).join("");
  const choices = (game.campaignStars(profile) >= game.endlessStars ? game.modes : game.difficulties).map((d, i) =>
    btn("preview:" + i, "<b>" + d.name + "</b>", "difficulty")
  ).join("");
  dialog("map", map.name,
    `<div class="levelSelect">
      <div class="chapterList" role="group" aria-label="Chapters">
        <img src="${mapArt[map.id]}" alt="">${chapters}
      </div>
      <div class="chapterDetail">
        <div class="difficultyCards" role="group" aria-label="Difficulty">${choices}</div>
        <div class="missionInfo" aria-live="polite"></div>
      </div>
    </div>` +
    '<div class="missionActions">' +
    '<div class="missionDeck" role="group" aria-label="Equipped towers"></div>' +
    btn("start:0", svg(Play) + "Play", "green launchLevel") + "</div>" +
    '<dialog class="towerPicker" aria-labelledby="pickerTitle"></dialog>');
  renderMissionDeck();
  previewDifficulty(0);
  overlay.querySelector(".difficulty").focus({preventScroll: true});
}
function renderMissionDeck() {
  const { deck } = profile;
  const portraits = deck.map(index => {
    const tower = types[index];
    return `<div class="deckTower" title="${tower.name}">
      ${portrait(view.form(tower, game.maxLevel, "A"))}
      ${btn("removeTower:" + index, svg(Trash2), "removeTower",
        "Remove " + tower.name + " from loadout", deck.length === 1)}
    </div>`;
  }).join("");
  overlay.querySelector(".missionDeck").innerHTML = portraits +
    (deck.length < game.deckLimit ? btn("pickTower", svg(Plus), "addTower", "Add tower") : "");
}
function openTowerPicker() {
  const picker = overlay.querySelector(".towerPicker");
  const available = types.filter(t => profile.owned.includes(t.i) && !profile.deck.includes(t.i));
  const options = available.map(t =>
    btn("addTower:" + t.i,
      portrait(view.form(t, game.maxLevel, "A")) + `<span>${t.name}<small>${t.role}</small></span>
      <span class="plantCost">${svg(Sprout)}${t.cost}</span>`,
      "towerOption", `Equip ${t.name}, ${t.role}, ${t.cost} spores`)
  ).join("");
  picker.innerHTML = '<header><h3 id="pickerTitle">Choose a tower</h3>' +
    btn("closePicker", svg(X), "icon", "Close tower picker") + "</header>" +
    (options || "<p>All your towers are equipped. Buy more in the village shop.</p>");
  picker.onclose = () => {
    const target = overlay.querySelector(".addTower, .launchLevel:enabled") ||
      overlay.querySelector('.difficulty[aria-pressed="true"]');
    target?.focus({preventScroll: true});
  };
  picker.showModal();
}
function enemyTrait(e, map) {
  if (e.small) return "Fast hatchling from a fallen spider.";
  if (e.boss) {
    if (e.flying) return "Flying boss. Ground-only towers cannot hit her.";
    if (e.brood) return "Resists slows and releases spiderlings on defeat.";
    if (map.jam) return "Resists slows and speeds up in jam.";
    if (e.armored) return "Armored boss. Resists slows and pushes through roots.";
    return "Resists slows and keeps moving through roots.";
  }
  if (e.brood) return "Splits into two fast spiderlings on defeat.";
  if (e.flying) return "Flies over the trail, out of reach of ground attacks.";
  if (e.armored) return "Armor reduces damage per hit.";
  if (e.k === 3) return "Sprints through jam.";
  if (map.jam) return "Speeds up when crossing spilled jam.";
  return "Unarmored and vulnerable to slows.";
}
function previewDifficulty(i) {
  selectedDifficulty = i;
  const d = game.modes[i], map = selectedMap, endless = d === game.endless;
  const payout = game.payouts(map, d, selectedChapter);
  const { total, enemies } = game.levelPreview(map, d, selectedChapter);
  const requirements = game.difficulties.map((_, j) =>
    game.missingClears(profile, map, selectedChapter, j));
  requirements.push([]);
  const locked = requirements[i].length > 0;
  overlay.querySelectorAll(".chapterChoice").forEach((button, c) => {
    button.setAttribute("aria-pressed", String(c === selectedChapter));
  });
  overlay.querySelectorAll(".difficulty").forEach((button, j) => {
    const cleared = profile.medals.includes(game.medalId(map, j, selectedChapter));
    button.setAttribute("aria-pressed", String(j === i));
    const blocked = requirements[j].length > 0;
    button.setAttribute("aria-label", game.modes[j].name + (cleared ? ", cleared" : blocked ? ", locked" : ""));
    button.querySelector("svg")?.remove();
    if (cleared) button.insertAdjacentHTML("beforeend", svg(Check));
    else if (blocked) button.insertAdjacentHTML("beforeend", svg(Lock));
  });
  const stats = [
    ["Waves", Waves, endless ? "∞" : d.waves],
    [endless ? "Best" : "Enemies", endless ? Crown : Bug, endless ? profile.endlessBest[game.endlessKey(map, selectedChapter)] || 0 : total, "Enemies"],
    ["Health", Heart, d.hp],
    ["Starting spores", Sprout, d.cash, "Spores"],
  ].map(([label, icon, value, key = label]) =>
    `<div class="stat${key}"><dt>${svg(icon)}${label}</dt><dd>${value}</dd></div>`
  ).join("");
  const roster = enemies.map(e => {
    const image = portrait(e.name + " head");
    const hp = e.minHp === e.maxHp ? e.maxHp : e.minHp + "–" + e.maxHp;
    return `<li>${image}<span class="enemyName">${e.name}</span>
      <span class="enemyHP statHealth">${svg(Heart)}${hp} HP</span>
      <span class="enemyTrait">${enemyTrait(e, map)}</span></li>`;
  }).join("");
  const missingAirDefense = map.id === "honey" &&
    !profile.deck.some(id => types[id].targets === "both");
  overlay.querySelector(".missionInfo").innerHTML = `
    <dl class="missionStats">${stats}</dl>
    ${locked ? `<p class="clearRequirement">${svg(Lock)}Clear ${requirements[i].join(" and ")} first.</p>` : ""}
    ${missingAirDefense ? "<p>Your loadout cannot hit flying enemies.</p>" : ""}
    ${endless ? `<p>Survive as long as you can. Earn ${payout.waveCoins} coins per wave and a diamond every five waves. No stars. Enemy health below covers waves 1–20.</p>` :
      `<div class="missionRewards"><strong>Full clear</strong>${rewards(payout.totalCoins, payout.diamonds)}</div>`}
    <ul class="roster" aria-label="Enemies">${roster}</ul>`;
  const play = overlay.querySelector(".launchLevel");
  play.dataset.action = "start:" + i;
  play.disabled = locked;
  play.innerHTML = svg(locked ? Lock : Play) + (locked ? "Locked" : "Play");
}
const movementKeys = () => (profile.azerty ? "ZQSD" : "WASD");
function pause() {
  dialog(
    "pause",
    r ? "Game paused" : "Settings",
    '<div class="preferences">' +
      [
        ["azerty", "AZERTY keyboard"],
        ["clickWalk", "Click to walk"],
        ["sound", "Forest sounds"],
      ]
        .map(([key, label]) =>
          btn(
            key,
            label +
              '<span class="switch">' +
              (profile[key] ? "On" : "Off") +
              "</span>",
            profile[key] ? "enabled" : "",
          ),
        )
        .join("") +
      '</div><div class="bindings">' +
      [
        [movementKeys(), "Move"],
        ["Shift", "Run"],
        ["Space", "Hold to jump higher"],
        ["Right drag", "Look around"],
        ["R", "Reset camera"],
        ["E", r ? "Use tower" : "Interact"],
        ...(r
          ? [
              ["1–5", "Plant tower"],
              ["Enter", "Start wave or call early at 50%"],
            ]
          : [
              ["M", "Village guide"],
              ["J", "Daily quests"],
            ]),
      ]
        .map(
          ([key, label]) => "<span><kbd>" + key + "</kbd>" + label + "</span>",
        )
        .join("") +
      '</div><p class="muted">' +
      (saveNote ? saveNote + " " : "") +
      (persist
        ? "Progress saves on this device."
        : "Storage unavailable. Progress lasts for this session.") +
      '</p><div class="actions">' +
      (r ? btn("leave", svg(House) + " Leave run", "red") : "") +
      btn("close", "Resume", "green") +
      "</div>",
  );
}
const towerPanel = $("#towerPanel"),
  towerTip = $("#towerTip"),
  number = (value) => String(Math.round(value * 100) / 100),
  statStyles = {
    Damage: [Swords, "#ff9086"],
    Range: [Crosshair, "#87d6ff"],
    "Min range": [Crosshair, "#87d6ff"],
    "Fires every": [Timer, "#ffda78"],
    "Peas per shot": [Sprout, "#bcf48f"],
    "Hits per thorn": [ChevronsRight, "#ffad76"],
    "Blast radius": [Waves, "#7adeff"],
    "Burn / sec": [Flame, "#ff996a"],
    "Blasts per shot": [Flame, "#ffb16d"],
    "Slows by": [Snowflake, "#9debff"],
    "Hits per pea": [ChevronsRight, "#ffad76"],
    "Poison lasts": [Timer, "#ffd276"],
    "Armor loss lasts": [Timer, "#ffd276"],
    "Mark lasts": [Timer, "#ffd276"],
    "Copy range": [Crosshair, "#87d6ff"],
    "Copy speed": [Gauge, "#ffe484"],
    "Damage per type": [Sparkles, "#ff938b"],
    "Extra damage": [Moon, "#deafff"],
    Targets: [Focus, "#a3d8ff"],
    "Elite damage": [Crown, "#ffaf87"],
    "Beetle damage": [Shield, "#ffb78f"],
    "Poison / sec": [Droplets, "#b1ee70"],
    "Slow lasts": [Timer, "#ffd276"],
    "Poison radius": [Cloud, "#c9ef9c"],
    "Armor removed": [Shield, "#ffb486"],
    "Chain range": [Zap, "#94d4ff"],
    "Last hit": [Zap, "#ffc88b"],
    "Hold time": [Leaf, "#b7ee99"],
    "Spores / wave": [Sprout, "#ffe384"],
    "Spores / kill": [Sprout, "#ffe384"],
    "Elite kill bonus": [Crown, "#ffe384"],
    Interest: [Sprout, "#ffe384"],
    "Max interest": [Sprout, "#ffe384"],
    "Extra range": [Focus, "#91ecfa"],
    "Attack speed": [Gauge, "#ffe484"],
    "Ally damage": [Sparkles, "#ff938b"],
    "Max hit": [Moon, "#deafff"],
    "Full power in": [Zap, "#d4bbff"],
    "Heal / wave": [HeartPulse, "#ff979a"],
    "Plant cost": [Sprout, "#ffe384"],
    "Upgrade cost": [Sprout, "#ffe384"],
  };
function statRows(unit, next = false, shop = false) {
  const current = new Map(game.towerStats(unit).map((unit) => [unit[0], unit])),
    future = next
      ? game.towerStats({ ...unit, ...next, level: unit.level + 1 })
      : [],
    after = new Map(future.map((unit) => [unit[0], unit])),
    labels = new Set([...current.keys(), ...after.keys()]);
  if (shop) {
    const planting = unit.level === 1,
      label = planting ? "Plant cost" : "Upgrade cost";
    labels.add(label);
    current.set(label, [
      label,
      planting
        ? unit.type.cost
        : game.upgradeCost({ ...unit, level: unit.level - 1 }),
      "",
    ]);
  }
  const display = (label) => (label ? number(label[1]) + label[2] : "—"),
    rows = Array.from(labels, (label) => {
      const [icon, color] = statStyles[label],
        from = current.get(label),
        to = after.get(label),
        changed = next && display(from) !== display(to);
      return (
        '<div style="--stat:' +
        color +
        '"><span>' +
        svg(icon) +
        label +
        "</span><b>" +
        display(from) +
        "</b>" +
        (changed
          ? '<i aria-hidden="true">' +
            svg(ArrowBigRight) +
            "</i><strong>" +
            display(to) +
            "</strong>"
          : "") +
        "</div>"
      );
    });
  return (
    '<div class="towerNumbers' +
    (next ? " compare" : "") +
    '">' +
    rows.join("") +
    "</div>"
  );
}
// Base tower, then upgrade paths A and B in the shop preview.
const shopDescriptions = {
  pea_sprout: [
    "Fires peas in quick succession at the front enemy.",
    "Peas pierce a second enemy behind the first. At level 6 they also explode on impact.",
    "Fires faster and splits each volley between several enemies.",
  ],
  boomshroom: [
    "Bombs groups of enemies. It can’t target enemies inside its minimum range.",
    "Drops larger bombs that burn enemies for 3 seconds. It can’t target enemies too close to it.",
    "Bombs several groups at once. Extra blasts deal less damage than the first.",
  ],
  frost_fern: [
    "Each pulse damages and slows every ground enemy in range.",
    "Each pulse damages nearby ground enemies and slows them more heavily.",
    "Pulses more often over a wider area, damaging and slowing ground enemies.",
  ],
  thorn_cactus: [
    "Fires thorns through enemies in a straight line. Aim down a long stretch of trail.",
    "Fires a wider volley that pierces more enemies in a line.",
    "Fires heavy thorns that pierce enemies in a line and ignore armor.",
  ],
  bell_hive: [
    "Sends bees to sting the enemy closest to the exit.",
    "Sends a swarm to sting several enemies at once.",
    "Bees seek out bosses and beetles first and deal extra damage to them.",
  ],
  toxic_bloom: [
    "Poisons enemies for damage over time. It targets unpoisoned enemies first.",
    "Poisons enemies for more damage each second. The poison also lasts longer.",
    "Each shot poisons the target and nearby enemies, dealing damage over time.",
  ],
  flintcap: [
    "Shots ignore armor and weaken it for other towers for 4 seconds.",
    "Shots ignore armor, weaken the target’s armor and damage nearby enemies.",
    "Targets beetles first, hits them harder and strips away more armor for other towers.",
  ],
  stormcap: [
    "Lightning jumps between nearby enemies, losing damage with each jump.",
    "Lightning jumps farther and hits more enemies. Each jump deals less damage.",
    "Lightning loses less damage with each jump. At level 6 every hit deals full damage.",
  ],
  dew_bell: [
    "Briefly stops the front enemies in place without dealing damage.",
    "Stops a larger group in place so other towers have more time to attack.",
    "Stops enemies for longer and casts more often. Each enemy can move briefly between holds.",
  ],
  sun_cup: [
    "Plant before a wave starts to earn spores when it ends.",
    "Plant before the wave starts to collect a larger spore payout when it ends.",
    "Speeds up nearby towers and earns spores at the end of each full wave.",
  ],
  drumroot: [
    "Speeds up nearby towers and heals the Heartshroom after each full wave.",
    "Gives nearby towers a larger attack speed boost and heals the Heartshroom after each full wave.",
    "Boosts nearby attack speed and damage. Heals the Heartshroom after each full wave.",
  ],
  moonshroom: [
    "Hits harder the longer it fires at one enemy. Switching targets resets its damage.",
    "Builds damage faster and reaches a higher peak while firing at the same enemy.",
    "Charges up against one enemy while firing weaker shots at nearby enemies.",
  ],
  berry_basket: [
    "Earns spores for nearby kills. If baskets overlap, you get the largest payout.",
    "Earns more spores per nearby kill. Overlapping baskets only pay once.",
    "Collects spores over a wider area, with a bonus for beetles and bosses.",
  ],
  acorn_vault: [
    "Earns interest on the lower of your starting and ending spore balances each wave.",
    "Earns a higher interest rate on saved spores. The lower balance at wave start or end counts.",
    "Raises the interest cap so large spore savings earn more each wave.",
  ],
  wind_lily: [
    "Lets nearby towers shoot farther. Only the strongest range boost applies.",
    "Adds more range to nearby towers. Overlapping lilies don’t add their boosts together.",
    "Lets nearby towers shoot farther and faster across a wider area.",
  ],
  ember_rose: [
    "Makes nearby towers hit harder. Only the strongest damage boost applies.",
    "Gives nearby towers a larger damage boost. Overlapping roses don’t stack.",
    "Makes nearby towers hit harder and attack faster.",
  ],
  mirror_orchid: [
    "Copies the nearest attacking tower, including its upgrades. Fires from the orchid at a share of its speed.",
    "Copies the nearest attacking tower more often. A copy speed of 100% matches its firing rate.",
    "Copies attacks from farther away and gives the copied attack extra range.",
  ],
  spore_cannon: [
    "Lobs a giant spore at groups on the ground. Keep it back from the trail.",
    "Each spore explodes across a wider area, hitting every ground enemy inside.",
    "Fires more often to catch groups that arrive close together.",
  ],
  elder_oak: [
    "Each different attacking tower in range adds damage to all nearby attacks. Repeats count once.",
    "Each different attacking tower adds a larger damage bonus. Only the strongest oak counts.",
    "Reaches more towers and speeds up their attacks. Different attackers still add damage.",
  ],
  eclipse_bloom: [
    "Marks enemies for four seconds. Hits from other towers deal extra damage to them.",
    "Other towers hit marked enemies even harder. Only the strongest mark applies.",
    "Marks several enemies at once so other towers can deal extra damage to the group.",
  ],
};
const specialties = [
  "Rapid pea shots",
  "Explosive caps",
  "Slowing pulse",
  "Pierces enemies in a line",
  "Targets the leading enemy",
  "Prefers unpoisoned targets",
  "Ignores and weakens armor",
  "Chain lightning",
  "Roots the leading enemies",
  "Plant before the wave starts",
  "Heals the Heartshroom after each full wave",
  "Charges on repeated hits",
  "Nearby kills pay once",
  "Pays interest on saved spores",
  "Extends nearby towers’ reach",
  "Boosts nearby towers’ damage",
  "Copies the nearest attacker",
  "Long-range ground blasts",
  "More damage for varied attackers",
  "Marks enemies for extra damage",
];
let selectedPath;
function dismissTower() {
  inspect = null;
  selectedPath = null;
  towerPanel.replaceChildren();
}
// A disabled button drops focus. Keep the unaffordable upgrade focusable.
function lockUpgrade(locked) {
  const button = towerPanel.querySelector(".grow");
  if (button.getAttribute("aria-disabled") !== String(!!locked))
    button.setAttribute("aria-disabled", !!locked);
}
function towerMenu(unit, previewPath) {
  inspect !== unit &&
    towerPanel.classList.toggle(
      "west",
      view.project(unit, 1).x > innerWidth * (innerWidth < 600 ? 0.5 : 0.7),
    );
  inspect = unit;
  placing = null;
  goal = null;
  firing = null;
  const type = unit.type,
    next = unit.level < game.maxLevel,
    fork = unit.level === 3,
    cost = game.upgradeCost(unit);
  selectedPath = fork ? previewPath : unit.path;
  const options = game.paths[type.i],
    branch = selectedPath ? options[selectedPath === "A" ? 0 : 1] : null,
    figure = (level) =>
      "<figure>" +
      portrait(view.form(type, level, selectedPath)) +
      "<figcaption>Lv. " +
      level +
      "</figcaption></figure>",
    choices = fork
      ? '<div class="fork" role="group" aria-label="Level 4 path">' +
        options
          .map(([name, desc, effect], index) => {
            const path = index ? "B" : "A";
            return btn(
              "path:" + path,
              portrait(view.form(type, 4, path)) +
                "<div><b>" +
                name +
                "</b><small>" +
                effect +
                "</small></div>",
              "branch " + (selectedPath === path ? "chosen" : ""),
              name + (path === "A" ? ", gold base, " : ", teal base, ") + desc,
            );
          })
          .join("") +
        "</div>"
      : "",
    description = branch
      ? "<b>" + branch[0] + "</b> " + branch[2]
      : specialties[type.i],
    price = '<span class="upgradePrice">' + svg(Sprout) + cost + "</span>";
  towerPanel.innerHTML =
    "<header><div><h2>" +
    type.name +
    "</h2>" +
    role(type) +
    (unit.starCount ? starRow(unit.starCount) : "") +
    "</div>" +
    btn("dismiss", svg(X), "dismiss", "Close tower panel") +
    "</header>" +
    (fork
      ? choices
      : '<div class="growth">' +
        figure(unit.level) +
        (next
          ? svg(ChevronRight) + figure(unit.level + 1)
          : "<strong>Level 6 / 6</strong>") +
        "</div><p>" +
        description +
        "</p>") +
    ([16,18].includes(type.i) ? '<p class="teamEffect"></p>' : "") +
    statRows(unit, next && (!fork || branch) ? { path: selectedPath } : false) +
    (next
      ? btn(
          "upgrade",
          (fork ? (branch ? "Lock in" : "Choose path") : "Upgrade") + price,
          "grow",
        )
      : btn("upgrade", svg(Check) + "Fully grown", "grow maxed")) +
    '<div class="missing"></div><div class="manage">' +
    btn("sell", "Sell " + svg(Sprout) + Math.floor(unit.spent * 0.7), "sell") +
    "</div>";
  lockUpgrade(!next || r.cash < cost || (fork && !branch));
  for (const option of towerPanel.querySelectorAll(".branch"))
    option.setAttribute("aria-pressed", option.classList.contains("chosen"));
  towerPanel.scrollTop = 0;
}
function hideTip() {
  towerTip.hidden = true;
}
function showTip(el) {
  if (mode || !el) return;
  const tower = types[profile.deck[Number(el.dataset.action.split(":")[1])]];
  if (!tower) return;
  const starCount = profile.stars[tower.id] ?? 0;
  towerTip.innerHTML =
    "<header><h2>" +
    tower.name +
    "</h2><span>" +
    svg(Sprout) +
    tower.cost +
    "</span></header>" +
    role(tower) +
    (starCount ? starRow(starCount) : "") +
    statRows({ type: tower, starCount: starCount, level: 1 }) +
    "<p>" +
    specialties[tower.i] +
    "</p>";
  towerTip.hidden = false;
  const rect = el.getBoundingClientRect(),
    left = Math.max(
      8,
      Math.min(
        innerWidth - towerTip.offsetWidth - 8,
        rect.left + (rect.width - towerTip.offsetWidth) / 2,
      ),
    );
  towerTip.style.left = left + "px";
  towerTip.style.bottom = innerHeight - rect.top + 15 + "px";
}
const slotOf = (el) => el?.closest?.(".slot[data-action^='slot:']");
hud.addEventListener("pointerover", (el) => {
  const tower = slotOf(el.target);
  el.pointerType !== "touch" &&
    tower &&
    tower !== slotOf(el.relatedTarget) &&
    showTip(tower);
});
hud.addEventListener("pointerout", (el) => {
  slotOf(el.target) !== slotOf(el.relatedTarget) && hideTip();
});
hud.addEventListener("focusin", (el) => showTip(slotOf(el.target)));
hud.addEventListener("focusout", hideTip);
window.addEventListener("resize", hideTip);
function end(newStar) {
  const won = r.done === "Victory",
    progress = game.progress(profile, r.map);
  const stars = game.campaignStars(profile);
  const openedMap = newStar && !game.openMapsForTesting &&
    game.maps.find(map => map.requiredStars === stars);
  sound(won ? 850 : 165, 0.34);
  dialog(
    "result",
    won ? r.map.name + " saved!" : "The Heartshroom fell",
    `<p class="statLine"><span>${r.map.name} <b>${progress.percent}%</b></span>
      <span>${r.map.chapters[r.chapter]}</span><span>${r.d.name}</span><span>${r.d === game.endless ?
        `Cleared <b>${r.cleared}</b> Best <b>${profile.endlessBest[game.endlessKey(r.map,r.chapter)]}</b>` :
        `Wave <b>${r.wave}/${r.d.waves}</b>`}</span></p>` +
      (won
        ? '<p class="statLine campaignGold">' +
          (newStar ? "<b>★ +1</b>" : "Star already earned") +
          "<b>" +
          stars +
          "/" +
          starTotal +
          "</b>" +
          (game.progress(profile).percent === 100 ? " Campaign complete!" : "") +
          "</p>"
        : "") +
      (openedMap ? `<p>New map <b>${openedMap.name}</b></p>` : "") +
      (newStar ? `<p>${rewardAt(stars)}</p>` : "") +
      '<h3 class="row">' +
      rewards(r.earned, r.diamonds) +
      ' earned</h3><div class="actions">' +
      btn("lobby", svg(House) + " Village") +
      btn("retry", "Play again", "green") +
      "</div>",
    false,
    false,
  );
}
function forecast(waveNumber) {
  const counts = r.map.enemies.map(() => 0);
  for (const index of game.wave(waveNumber, r.d, r.map, r.chapter)) counts[index]++;
  return r.map.enemies
    .map((name, index) =>
      counts[index]
        ? '<span class="mobCount" title="' +
          name +
          '"><img alt="' +
          name +
          '" src="' +
          view.portraits[name + " head"] +
          '">' +
          counts[index] +
          "</span>"
        : "",
    )
    .join("");
}
function wavePanel() {
  if (!r || r.done) return "";
  const number = Math.max(1, r.wave),
    final = number === r.d.waves,
    upcoming = r.active && !final,
    button = r.active
      ? final
        ? ""
        : btn(
            "wave",
            svg(ChevronsRight) +
              "Skip to " +
              (r.wave + 1) +
              "<span>" +
              svg(Sprout) +
              "<b></b></span>",
            "rush",
          )
      : btn("wave", svg(Play) + "Start wave 1", "startWave");
  return (
    '<section id="waves" aria-label="Waves"><div class="waveStatus"><div class="waveInfo"><strong>Wave ' +
    number +
    "<small> / " +
    (r.d === game.endless ? "∞" : r.d.waves) +
    '</small></strong><span id="progress"></span></div><div class="lineup">' +
    (upcoming ? "<small>Next</small>" : "") +
    forecast(upcoming ? number + 1 : number) +
    '</div><div class="waveTrack" role="progressbar" aria-label="Wave progress" aria-valuemin="0" aria-valuemax="100"><i></i><span class="halfway"></span></div></div>' +
    button +
    "</section>"
  );
}
function updateWave() {
  const panel = $("#progress");
  if (!panel) return;
  const wave = r.waves.at(-1),
    bonus = game.earlyBonus(r),
    percent = r.active
      ? wave?.number === r.wave
        ? Math.floor((100 * (wave.total - wave.remaining)) / wave.total)
        : 100
      : 0,
    // The newest wave can finish first. Name the one still on the field.
    text =
      wave && wave.number !== r.wave
        ? "Wave " + r.waves.map((w) => w.number).join(", ") + " remains"
        : (r.waves.length > 1 ? r.waves.length + " waves  " : "") +
          percent +
          "%";
  if (panel.textContent !== text) {
    panel.textContent = text;
    const track = $("#waves .waveTrack");
    track.setAttribute("aria-valuenow", percent);
    track.firstChild.style.width = percent + "%";
    track.classList.toggle("ready", !!bonus);
  }
  const button = $("#waves .rush");
  if (button) {
    button.hidden = !bonus;
    const amount = button.querySelector("b");
    amount.textContent !== "+" + bonus && (amount.textContent = "+" + bonus);
  }
}
function updateSporeBalance() {
  const cash = $("#cash");
  if (cash && cash.textContent !== String(r.cash)) {
    cash.textContent = r.cash;
    for (const slot of hud.querySelectorAll(".slot[data-action^=slot]")) {
      const tower =
          types[profile.deck[Number(slot.dataset.action.split(":")[1])]],
        short = tower.cost - r.cash;
      slot.classList.toggle("short", short > 0);
      slot.setAttribute(
        "aria-label",
        tower.name +
          ", " +
          tower.role +
          ", " +
          tower.cost +
          " spores" +
          (short > 0 ? ", need " + short + " more" : ""),
      );
    }
  }
}
function renderHUD() {
  keepFocus(drawHUD);
}
function drawHUD() {
  hideTip();
  const common = btn(
      "pause",
      svg(r ? Pause : Settings),
      "icon",
      r ? "Pause" : "Settings and help",
    ),
    header = r
      ? '<div class="left">' +
        chip(
          svg(Sprout) + '<strong id="cash"></strong><span>spores</span>',
          "sporeBalance",
        ) +
        '<div class="battleStatus">' +
        chip(svg(Heart) + '<span id="hp">' + r.hp + "</span>", "heart") +
        btn(
          "speed",
          svg(FastForward) + fast + "×",
          "",
          "Change game speed: " + fast + "×",
        ) +
        '</div></div><div class="right">' +
        common +
        "</div>"
      : '<div class="brand">' +
        portrait(profile.hats) +
        "<div><h1>Sporebound</h1><span>" +
        svg(MapPin) +
        ' Mushroom Village</span></div></div><div class="right">' +
        wallet() +
        btn(
          "guide",
          svg(Compass) + '<span class="hideSmall">Village</span>',
          "",
          "Village guide (M)",
        ) +
        common +
        "</div>";
  const slots = Array.from({ length: game.deckLimit }, (_, i) => {
    const t = types[profile.deck[i]];
    return t
      ? btn(
          "slot:" + i,
          role(t, true) +
            portrait(view.form(t, 1)) +
            (profile.stars[t.id] ? starRow(profile.stars[t.id]) : "") +
            "<kbd>" +
            (i + 1) +
            "</kbd><small>" +
            (r ? svg(Sprout) + t.cost : t.name) +
            "</small>",
          "slot " + (placing === t ? "active" : ""),
          "",
        )
      : r
        ? ""
        : btn("shop", svg(Plus), "slot empty", "Empty slot");
  }).join("");
  const message =
    r && placing
      ? btn("cancel", placing.name + svg(X), "placement", "Cancel placement")
      : "";
  hud.innerHTML =
    '<div class="top">' +
    header +
    "</div>" +
    (r
      ? routeMap()
      : btn(
          "shop",
          svg(Backpack) + "<span>Inventory</span>",
          "inventory",
          "Inventory",
        ) +
        '<aside id="questSide"><button class="questArrow" data-action="toggleQuests" aria-controls="questList">' +
        svg(ChevronRight) +
        '</button><div id="questList"></div></aside>') +
    '<button id="interact" data-action="interact" hidden></button>' +
    '<div class="dock">' +
    message +
    '<div class="bar">' +
    slots +
    "</div>" +
    '</div><div class="joy"><b></b></div><button class="hop" aria-label="Jump">Jump</button>' +
    wavePanel();
  updateWave();
  for (const slot of hud.querySelectorAll(".slot[data-action^=slot]")) {
    slot.setAttribute(
      "aria-label",
      types[profile.deck[Number(slot.dataset.action.split(":")[1])]].name +
        ", " +
        types[profile.deck[Number(slot.dataset.action.split(":")[1])]].role,
    );
    slot.setAttribute("aria-describedby", "towerTip");
  }
  if (r) updateSporeBalance();
  else updateQuests();
  labels.innerHTML = r
    ? r.map.markers
        .map(
          (pos, i) =>
            '<span class="landmark">' +
            (pos === r.map.end
              ? "Heartshroom"
              : r.map.routes.length === 1
                ? "Entrance"
                : r.map.id === "honey"
                  ? i
                    ? "Wasp hive"
                    : "Ground entrance"
                  : i === 0
                    ? "North entrance"
                    : "South entrance") +
            "</span>",
        )
        .join("")
    : "";
}
function release() {
  firing = null;
  placing = null;
  dismissTower();
  renderHUD();
}
function inReach() {
  if (placing) return;
  let nearest,
    limit = r ? 2.2 : 3.85;
  for (const a of r ? r.towers : sites) {
    const distance = Math.hypot(game.dist(p, a), p.y);
    if (distance < limit) {
      nearest = a;
      limit = distance;
    }
  }
  return nearest;
}
function interact() {
  if (!r) {
    const a = inReach();
    if (a) action(a.id);
    else guide();
  } else {
    const a = inReach();
    if (a) towerMenu(a);
    else notify("Walk closer or click a tower");
  }
}
function action(value) {
  const [id, n] = value.split(":"),
    i = +n;
  // Only the result buttons work once a run has ended.
  if (r?.done && ["close", "pause", "slot", "speed", "wave"].includes(id))
    return;
  if (id === "dismiss") return dismissTower();
  if (id === "interact") return interact();
  if (id === "close") {
    inspect = null;
    close();
  }
  if (!r) {
    renew();
    if (id === "guide") return guide();
    if (id === "catalog") return catalog();
    if (mode === "catalog" && id === "enemy") return inspectEnemy(i);
    if (id === "visit") return visit(sites[i]);
    if (id === "home") return visit();
    if (id === "quests" || id === "toggleQuests") {
      profile.questsClosed = id === "toggleQuests" && !$("#questList").hidden;
      save();
      if (mode) close();
      else updateQuests();
      return;
    }
    if (id === "claim") {
      if (claim(profile, i)) {
        save();
        sound(860);
        renderHUD();
        notify("Quest reward collected!");
        return;
      }
      return updateQuests();
    }
    if (id === "hats" || id === "trails") return boutique(id);
    if (id === "hatsItem" || id === "trailsItem") {
      const kind = id.slice(0, -4);
      if (dress(profile, kind, i)) {
        save();
        view.outfit();
        sound(736);
      }
      return boutique(kind);
    }
  }
  if (id === "pause") pause();
  if (id === "shop" && !r) shopMenu();
  if (id === "map" && !r) return playMenu();
  if (id === "level" && !r && game.unlocked(profile, game.maps[i]))
    return difficulty(game.maps[i]);
  if (mode === "maps" && id === "rewards") return rewardList();
  if (mode === "map" && id === "preview") return previewDifficulty(i);
  if (mode === "map" && id === "pickTower") return openTowerPicker();
  if (mode === "map" && id === "closePicker") return overlay.querySelector(".towerPicker").close();
  if (mode === "map" && (id === "removeTower" || id === "addTower")) {
    if (!game.setEquipped(profile, i, id === "addTower")) return;
    save();
    renderMissionDeck();
    previewDifficulty(selectedDifficulty);
    if (id === "addTower") overlay.querySelector(".towerPicker").close();
    else overlay.querySelector(".addTower").focus({preventScroll: true});
    return;
  }
  if (mode === "map" && id === "chapter") {
    selectedChapter = i;
    return previewDifficulty(selectedDifficulty);
  }
  if (mode === "shop" && id === "skin") {
    const t = types[chosen];
    if (!profile.owned.includes(chosen) || game.campaignStars(profile) < t.skinStars) return;
    profile.skins[t.id] = !profile.skins[t.id];
    view.setSkin(t, profile.skins[t.id]);
    save();
    overlay.querySelector(".card.selected img").src = view.portraits[view.form(t, 6, "A")];
    shopMenu();
    overlay.querySelector(".skinToggle").focus({preventScroll:true});
    return;
  }
  if (id === "choose") {
    shopMenu(i);
  }
  if (mode === "shop" && id === "previewLevel") {
    shopLevel = i;
    return previewShopTower();
  }
  if (mode === "shop" && id === "previewPath") {
    shopPath = n;
    return previewShopTower();
  }
  if (id === "equip") {
    const equip = !profile.deck.includes(chosen);
    if (!game.setEquipped(profile, chosen, equip))
      return notify(equip ? "Unequip a tower to free a slot" : "Keep at least one tower equipped");
    save();
    shopMenu();
  }
  if (id === "addStar" && !r && game.addStar(profile, types[chosen])) {
    save();
    sound(1040);
    $("#notice").textContent = "";
    shopMenu();
    return;
  }
  if (id === "buy" && game.buy(profile, types[chosen])) {
    save();
    sound(900);
    shopMenu();
    notify("Unlocked " + types[chosen].name);
  }
  if (id === "start" && mode === "map" && !r && game.unlocked(profile, selectedMap)) {
    const d = game.modes[i];
    if (!d || i !== selectedDifficulty || (d === game.endless
      ? game.campaignStars(profile) < game.endlessStars
      : game.missingClears(profile, selectedMap, selectedChapter, i).length))
      return;
    if (
      !profile.deck.some(
        (k) => types[k].dmg && types[k].cost <= d.cash,
      )
    )
      return notify("Equip an affordable attacking tower first");
    start(d);
  }
  if (id === "retry") start(r.d);
  if (id === "lobby") start();
  if (id === "leave")
    dialog(
      "leave",
      "Return to the village?",
      "<p>You keep " +
        rewards(r.earned, r.diamonds) +
        '. The current run will end.</p><div class="actions">' +
        btn("pause", "Back") +
        btn("lobby", "Return to village", "red") +
        "</div>",
    );
  if (id === "sound" || id === "azerty" || id === "clickWalk") {
    profile[id] = !profile[id];
    save();
    pause();
  }
  if (id === "slot") {
    const t = types[profile.deck[i]];
    if (!t) return;
    if (!r) return shopMenu(t.i);
    const was = placing;
    release();
    if (r.cash < t.cost) return notify("Spores needed", t.cost - r.cash);
    placing = was === t ? null : t;
    renderHUD();
  }
  if (id === "speed" && r) {
    fast = fast === 2 ? 1 : fast + 0.5;
    const button = hud.querySelector('[data-action="speed"]');
    button.lastChild.textContent = fast + "×";
    button.title = "Change game speed: " + fast + "×";
    button.setAttribute("aria-label", button.title);
  }
  if (id === "wave") {
    if (!r || mode) return;
    const bonus = game.earlyBonus(r);
    if (!game.begin(r)) return;
    if (bonus) notify("Early start", "+" + bonus + " spores");
    else {
      $("#notice").textContent = "";
      placing = null;
    }
    sound(bonus ? 620 : 270, 0.23);
    renderHUD();
  }
  if (
    ["upgrade", "sell", "path"].includes(id) &&
    (!inspect || mode || !r?.towers.includes(inspect))
  )
    return;
  if (id === "path" && inspect.level === 3) return towerMenu(inspect, n);
  if (id === "upgrade") {
    if (
      game.upgrade(r, inspect, inspect.level === 3 ? selectedPath : undefined)
    ) {
      renew();
      profile.daily.upgrades++;
      save();
      sound(880);
      towerMenu(inspect);
      const name = inspect.path
        ? game.paths[inspect.type.i][inspect.path === "A" ? 0 : 1][0]
        : inspect.type.name;
      notify(name, "Lv. " + inspect.level + "/" + game.maxLevel);
    }
  }
  if (id === "sell") {
    r.cash += Math.floor(inspect.spent * 0.7);
    r.towers.splice(r.towers.indexOf(inspect), 1);
    dismissTower();
  }
  if (id === "cancel") release();
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (button) {
    hideTip();
    if (e.detail) button.blur();
    // Jump acts on press and has no click action.
    if (!button.dataset.action || button.getAttribute("aria-disabled") === "true")
      return;
    sound();
    keepFocus(() => action(button.dataset.action));
  } else if (e.target === overlay && mode !== "result") {
    inspect = null;
    close();
  }
});
window.addEventListener("keydown", (e) => {
  // Holding Enter must not buy every upgrade in a row.
  if (e.repeat && e.key === "Enter" && e.target.closest?.("button"))
    e.preventDefault();
  if (e.repeat || !p) return;
  const k = e.key.toLowerCase();
  if (e.target.closest?.("button") && (k === "enter" || k === " ")) return;
  if (k === "escape") {
    if (overlay.querySelector(".towerPicker[open]")) return;
    if (mode === "result") return;
    if (mode === "map") return playMenu();
    if (mode) action("close");
    else if (inspect) dismissTower();
    else if (placing) release();
    else pause();
    return;
  }
  if (mode) return;
  if (e.metaKey || e.ctrlKey || e.altKey) {
    clearInput();
    return;
  }
  if (k === "shift" || movementKeys().toLowerCase().includes(k)) {
    if (k !== "shift") {
      goal = stick = touching = null;
      joy = { x: 0, z: 0 };
      e.preventDefault();
    }
    held.set(physicalKey(e), k);
    return;
  }
  if (k === " ") {
    e.preventDefault();
    jump(p);
  }
  if (k === "r") {
    pitch = yaw = 0;
    zoom = r ? 1 : 1.3;
  }
  if (!r && k === "m") return guide();
  if (!r && k === "j") return action("toggleQuests");
  if (k === "e") return interact();
  if (k === "enter" && r) action("wave");
  const slot =
    profile.azerty && /^Digit[1-5]$/.test(e.code) ? e.code.slice(-1) : k;
  if (/^[1-5]$/.test(slot)) action("slot:" + (+slot - 1));
});
window.addEventListener(
  "keyup",
  (e) => {
    if (e.key === " " || e.code === "Space") {
      if (p) p.jumping = false;
      return;
    }
    // Some embedded browsers omit code on release. Fall back to the letter.
    if (!held.delete(physicalKey(e))) {
      const letter = e.key.toLowerCase();
      for (const [code, key] of held) if (key === letter) held.delete(code);
    }
  },
  true,
);
function lostFocus() {
  clearInput();
  if (r?.active && !mode) pause();
}
window.addEventListener("blur", lostFocus);
window.addEventListener("pagehide", lostFocus);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) lostFocus();
});
function locate(e) {
  pointer = { x: e.clientX, y: e.clientY };
}
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onwheel = (e) => {
  if (!mode)
    zoom = Math.min(1.45, Math.max(0.7, zoom + Math.sign(e.deltaY) * 0.08));
};
canvas.onpointerdown = (e) => {
  if (mode || !p) return;
  if (firing === null) locate(e);
  if (e.button === 2) {
    goal = null;
    if (placing) return release();
    drag = { ...pointer, id: e.pointerId };
    return;
  }
  if (e.pointerType === "touch") {
    const press = (touching = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
    });
    // Swipe to orbit. Holding still starts a cast, then dragging aims it.
    if (r?.active && !placing)
      setTimeout(() => {
        if (touching === press && !mode && r?.active) {
          touching = null;
          firing ??= press.id;
        }
      }, 180);
    return;
  }
  tapWorld(e.pointerId);
};
function tapWorld(id) {
  const a = view.ground(pointer.x, pointer.y);
  if (placing) {
    if (game.dist(a, p) < 1.1) return notify("Leave room for your guardian");
    const t = game.build(r, placing, a);
    if (!t)
      return notify(
        r.cash < placing.cost
          ? "Not enough spores"
          : "Find open grass away from the trail",
      );
    sound(770);
    placing = null;
    renderHUD();
    return;
  }
  if (r) {
    const t = r.towers.find((t) => {
      const screen = view.project(t, 1.3);
      return (
        game.dist(a, t) < 0.98 ||
        (screen.visible &&
          Math.hypot(screen.x - pointer.x, screen.y - pointer.y) < 36)
      );
    });
    if (t) return towerMenu(t);
    if (inspect) dismissTower();
    if (r.active) {
      firing ??= id;
      return;
    }
  } else {
    const stall = view.stallAt(pointer.x, pointer.y);
    if (stall) return action(stall);
    const site = circles.find((b) => game.dist(a, b) <= b.radius);
    if (site) return action(site.id);
    if (Math.abs(a.x) > 80 || Math.abs(a.z) > 80) return;
  }
  if (profile.clickWalk && !movingByKey() && !stick) goal = a;
}
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".hop") && !mode) {
    e.target.setPointerCapture(e.pointerId);
    jump(p);
  }
  const el = e.target.closest(".joy");
  if (el) {
    el.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    stick = {
      id: e.pointerId,
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
    };
    goal = null;
  }
});
window.addEventListener("pointermove", (e) => {
  if (stick?.id === e.pointerId) {
    joy = { x: (e.clientX - stick.x) / 35, z: (e.clientY - stick.y) / 35 };
    const knob = $(".joy b");
    if (knob)
      knob.style.transform =
        "translate(" +
        Math.max(-24, Math.min(24, joy.x * 24)) +
        "px," +
        Math.max(-24, Math.min(24, joy.z * 24)) +
        "px)";
    return;
  }
  // Another finger, such as the one on Jump, must not move the aim.
  const owner = firing ?? drag?.id ?? touching?.id;
  if (owner != null && owner !== e.pointerId) return;
  locate(e);
  if (
    touching?.id === e.pointerId &&
    Math.hypot(pointer.x - touching.x, pointer.y - touching.y) > 6
  ) {
    drag = touching;
    touching = null;
  }
  if (drag) {
    yaw -= (pointer.x - drag.x) * 0.007;
    pitch = Math.max(
      -1.68,
      Math.min(1.27, pitch + (pointer.y - drag.y) * 0.005),
    );
    drag = { ...pointer, id: e.pointerId };
  }
});
function up(e) {
  if (e.target.closest?.(".hop") && p) p.jumping = false;
  if (touching?.id === e.pointerId) {
    touching = null;
    if (e.type === "pointerup" && !mode) {
      const aim = pointer;
      locate(e);
      tapWorld(e.pointerId);
      if (firing !== null && firing !== e.pointerId) pointer = aim;
    }
  }
  if (stick?.id === e.pointerId) {
    stick = null;
    joy = { x: 0, z: 0 };
    if ($(".joy b")) $(".joy b").style.transform = "";
  }
  if (drag?.id === e.pointerId) drag = null;
  if (firing === e.pointerId) firing = null;
}
window.addEventListener("pointerup", up);
window.addEventListener("pointercancel", up);
let springLock = null;
let activeCircle = null;
function gather() {
  // Leave a margin so tiny steps on the rim cannot reopen a closed menu.
  if (activeCircle && game.dist(p, activeCircle) > activeCircle.radius + 0.16)
    activeCircle = null;
  if (!activeCircle && p.grounded && p.y < 0.3) {
    activeCircle = circles.find((c) => game.dist(p, c) <= c.radius);
    if (activeCircle) {
      sound(659, 0.18);
      action(activeCircle.id);
      if (activeCircle.id === "quests") {
        const list = $("#questList");
        list.scrollTop = 0;
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          list.animate(
            [
              { outline: "2px solid #fff098" },
              { outline: "2px solid transparent" },
            ],
            850,
          );
      }
    }
  }
  const spring = springs.find((a) => game.dist(p, a) < 1.06);
  if (!spring) springLock = null;
  if (spring && springLock !== spring && p.y < 0.85 && p.vy <= 0) {
    springLock = spring;
    p.x = spring.x;
    p.z = spring.z;
    launch(p);
    goal = null;
    sound(433, 0.28);
  }
  if (spring && p.vy <= 0 && p.y < 0.83) {
    p.grounded = true;
    p.grace = 0.1;
    p.boosted = false;
    p.shadowY = p.y = 0.83;
    p.vy = 0;
  }
  for (const [i, b] of buttons.entries()) {
    if (
      profile.daily.buttons.includes(i) ||
      game.dist(p, b) > 1.19 ||
      Math.abs(p.y + 0.9 - (b.high ? 4.7 : 1)) > 1.17
    )
      continue;
    profile.daily.buttons.push(i);
    updateQuests();
    save();
    sound(1040, 0.19);
    if (profile.daily.buttons.length === buttons.length)
      notify("All buttons found!");
    else
      notify(
        "Lost buttons",
        profile.daily.buttons.length + "/" + buttons.length,
      );
  }
}
function walk(dt) {
  const [forward, left, back, right] = movementKeys().toLowerCase();
  const keys = new Set(held.values());
  const h = keys.has(right) - keys.has(left) + joy.x,
    v = keys.has(back) - keys.has(forward) + joy.z;
  let x = h * Math.cos(yaw) + v * Math.sin(yaw),
    z = v * Math.cos(yaw) - h * Math.sin(yaw);
  if (x || z) goal = null;
  if (goal) {
    x = goal.x - p.x;
    z = goal.z - p.z;
    if (Math.hypot(x, z) < 0.14) {
      goal = null;
      x = z = 0;
    }
  }
  const len = Math.hypot(x, z);
  const sticky =
    (view.terrain.isHive || view.terrain.isNight || view.terrain.picnic) &&
    p.grounded &&
    view.terrain.ponds.some(
      ({ x, z, s }) => Math.hypot(p.x - x, (p.z - z) / 0.8) < s,
    );
  const speed =
    (keys.has("shift") ? 8 : 4.7) *
    (sticky ? (view.terrain.isNight ? 0.37 : 0.55) : 1);
  const factor =
    len < 0.1 || (!r && springLock && p.vy > 12)
      ? 0
      : Math.min(goal ? 1 / dt : Infinity, speed / len);
  if (factor) p.angle = Math.atan2(x, z);
  const prevX = p.x,
    prevZ = p.z;
  const moved = move(p, view.terrain, dt, x * factor, z * factor, r?.towers);
  if (goal && (!moved || game.dist(goal, p) >= len - 0.001)) goal = null;
  p.speed = dt > 0 ? Math.hypot(p.x - prevX, p.z - prevZ) / dt : 0;
  return moved;
}
window.addEventListener("resize", () => {
  for (const el of labels.children) delete el._width;
});
function routeMap() {
  return (
    '<svg id="route" viewBox="' +
    r.map.box +
    '" aria-label="' +
    r.map.name +
    ' route">' +
    routeArt(r.map) +
    '<g id="dots"></g><path id="compass" fill="#fffdf2" stroke="#1b4736" stroke-width=".34" d="M0 -2.35L1.56 1.65 0 .99 -1.56 1.65Z"/></svg>'
  );
}
function trackRoute() {
  const a = p;
  $("#compass").setAttribute(
    "transform",
    "translate(" +
      a.x +
      " " +
      a.z +
      ") rotate(" +
      (-yaw * 180) / Math.PI +
      ") scale(2)",
  );
  const dots = (items, color, radius) =>
    items
      .map(
        (o) =>
          '<circle cx="' +
          o.x +
          '" cy="' +
          o.z +
          '" r="' +
          radius +
          '" fill="' +
          color +
          '"/>',
      )
      .join("");
  $("#dots").innerHTML =
    dots(r.towers, "#7afab4", 1.55) + dots(r.bugs, "#ab34cf", 1.45);
}
function markers() {
  const prompt = $("#interact"),
    target = inReach();
  prompt.hidden = !!placing || !target || target === inspect;
  if (target) {
    const name = target.name ?? target.type.name;
    if (prompt.dataset.target !== name) {
      prompt.dataset.target = name;
      prompt.innerHTML = "<kbd>E</kbd>" + name;
    }
  }
  if (!r) {
    meters.innerHTML = "";
    return;
  }
  trackRoute();
  for (const [i, pos] of r.map.markers.entries()) {
    const el = labels.children[i],
      v = view.project(pos, pos === r.map.end ? 4.7 : 5.6);
    el.style.display =
      v.visible &&
      !(
        r.active &&
        ((r.map.id === "honey" && i === 1) ||
          (r.map.id === "spiderwood" && i === 0))
      ) &&
      (pos.x - p.x) * Math.sin(yaw) + (pos.z - p.z) * Math.cos(yaw) < 0 &&
      v.y > 180 &&
      v.y < innerHeight * 0.72 &&
      game.dist(pos, p) > 7 &&
      v.x > 90 &&
      v.x < innerWidth - 90
        ? ""
        : "none";
    el.style.left = v.x + "px";
    el.style.top = v.y - (i ? 43 : 32) + "px";
  }
  if (inspect && [16,18].includes(inspect.type.i)) {
    const line = towerPanel.querySelector(".teamEffect");
    const source = inspect.type.i === 16 && game.mirrorSource(r, inspect);
    const text = inspect.type.i === 16
      ? source ? "Copying " + source.type.name : "Plant an attacker nearby"
      : "Nearby damage +" + number(100 * game.oakBonus(r, inspect)) + "%";
    if (line.textContent !== text) line.textContent = text;
  }
  if (inspect && inspect.level < game.maxLevel) {
    const missing = Math.max(0, game.upgradeCost(inspect) - r.cash);
    lockUpgrade(missing || (inspect.level === 3 && !selectedPath));
    const note = towerPanel.querySelector(".missing");
    if (note && note.dataset.amount !== String(missing)) {
      note.dataset.amount = missing;
      note.textContent = missing ? "Need " + missing + " more spores" : "";
    }
  }
  updateWave();
  updateSporeBalance();
  $("#hp").textContent = r.hp;
  meters.innerHTML =
    r.bugs
      .map((b) => {
        const v = view.project(
          b,
          b.small ? 0.81 : [1.22, 1.53, 3.8, 1.52][b.k] + b.lift,
        );
        return v.visible
          ? '<div class="hp' + (b.markTime > 0 ? ' marked' : '') + '" style="left:' +
              v.x +
              "px;top:" +
              v.y +
              'px"><i style="width:' +
              (100 * (b.chip || b.hp)) / b.max +
              '%"></i><div style="width:' +
              (100 * b.hp) / b.max +
              '%"></div><span>' +
              Math.ceil(b.hp) +
              "</span></div>"
          : "";
      })
      .join("") +
    r.hits
      .map((h) => {
        const v = view.project(
          h,
          (h.small ? 0.81 : [1.22, 1.53, 3.8, 1.52][h.k] + h.lift) +
            0.33 +
            h.age * 1.57,
        );
        return v.visible
          ? '<b class="hitValue' +
              (h.dead ? " fatal" : "") +
              '" style="left:' +
              v.x +
              "px;top:" +
              (v.y - 26) +
              "px;opacity:" +
              Math.min(1, (0.65 - h.age) * 4) +
              '">−' +
              h.damage +
              "</b>"
          : "";
      })
      .join("");
}
let last = 0;
function shoot(a, b, i, shot) {
  if (!a) view.impact(shot);
  if (profile.sound) combat(i, !a, !a && b.hp <= 0);
}
// At an oblique angle the ground behind a bug can be several metres
// away from its body. Snap casts to the visible target under the cursor.
function castTarget(point) {
  let target = point,
    best = Infinity;
  for (const unit of r.bugs) {
    const h = unit.small ? 0.29 : [0.52, 0.68, 1.76, 0.65][unit.k] + unit.lift;
    const center = view.project(unit, h);
    if (!center.visible) continue;
    const radius = Math.max(
      11,
      Math.abs(view.project(unit, unit.lift).y - center.y) * 1.24,
    );
    const d = Math.hypot(center.x - pointer.x, center.y - pointer.y);
    if (d < radius && d < best) {
      best = d;
      target = unit;
    }
  }
  return target;
}
function frame(now) {
  const dt = Math.max(0, Math.min(0.08, (now - last) / 1000));
  last = now;
  const second = Math.floor(Date.now() / 1000);
  if (second !== lastQuestSecond) {
    lastQuestSecond = second;
    renew();
    const timer = $('#questList:not([hidden]) [role="timer"]');
    if (timer) timer.textContent = questCountdown();
  }
  if (!mode) {
    elapsed += dt;
    const moving = walk(dt);
    if (!r) gather();
    view.cameraAt(p, yaw, !!r, zoom, pitch, dt);
    const a = view.ground(pointer.x, pointer.y);
    if (r?.active) {
      const before = r.earned,
        cleared = r.cleared,
        gemsBefore = r.diamonds;
      const fire = firing !== null,
        aim = fire ? castTarget(a) : a;
      let remain = dt * fast;
      while (remain > 0) {
        const tick = Math.min(1 / 60, remain);
        game.step(r, tick, { player: p, fire, aim }, shoot);
        remain -= tick;
      }
      if (r.done || r.cleared > cleared) {
        if (r.done) firing = null;
        renew();
        if (r.earned > before) {
          profile.daily.waves += r.cleared - cleared;
          if (r.towers.some((t) => t.type.i === 2))
            profile.daily.fern += r.cleared - cleared;
        }
        const newStar = game.recordProgress(profile, r);
        profile.coins += r.earned - before;
        profile.diamonds += r.diamonds - gemsBefore;
        save();
        renderHUD();
        if (r.done) end(newStar);
        else {
          sound(760, 0.22);
          notify("Wave cleared ");
          $("#notice").insertAdjacentHTML(
            "beforeend",
            rewards(r.earned - before, r.diamonds - gemsBefore, false),
          );
        }
      }
    }
    const preview = placing
      ? {
          x: a.x,
          z: a.z,
          type: placing,
          ok:
            game.dist(a, p) >= 1.1 &&
            game.valid(r, a) &&
            r.cash >= placing.cost,
        }
      : null;
    markers();
    view.draw(p, r, elapsed, dt, preview, inspect, moving);
  }
  requestAnimationFrame(frame);
}
view
  .load(types, profile)
  .then(() => {
    start();
    if (saveNote || opened.status === "old") save();
    if (saveNote) notify(saveNote);
    requestAnimationFrame(frame);
  })
  .catch((e) => {
    console.error(e);
    overlay.innerHTML =
      '<div class="loading">Could not load the village. ' +
      e.message +
      "</div>";
  });
