import { field } from "./game.js";
import { villageBounds } from "./hub.js";
// Build the collision world using the same positions and scales as the Blender instances.
// Short rows of overlapping cylinders follow rails, counters and the curved arch.
const radius = 0.32;
export class Terrain {
  constructor(battle = false) {
    this.battle = battle;
    this.bounds = battle ? field : villageBounds;
    this.ponds = [];
    this.cells = new Map();
  }
  solid(x, z, r, top, base = 0) {
    const body = { x, z, r, top, base };
    const margin = r + radius + 1;
    for (
      let i = Math.floor((x - margin) / 4);
      i <= Math.floor((x + margin) / 4);
      i++
    )
      for (
        let j = Math.floor((z - margin) / 4);
        j <= Math.floor((z + margin) / 4);
        j++
      ) {
        const key = i * 100 + j;
        if (!this.cells.has(key)) this.cells.set(key, []);
        this.cells.get(key).push(body);
      }
  }
  place(name, x, z, s = 1, angle = 0, y = 0) {
    const c = Math.cos(angle),
      d = Math.sin(angle);
    const add = (a, b, r, h, base = 0) =>
      this.solid(
        x + s * (a * c + b * d),
        z + s * (b * c - a * d),
        s * r,
        y + s * h,
        y + s * base,
      );
    const rail = (width, depth, r, h, base = 0) => {
      const count = Math.ceil((width * 2) / r);
      for (let i = 0; i <= count; i++)
        add(width * ((2 * i) / count - 1), depth, r, h, base);
    };
    switch (name) {
      case "WateringCan":
        add(0, 0, 5, 9.3);
        for (let i = 0; i < 6; i++)
          add(4 + i * 1.5, 0, 1.5, 4 + i * 1.5, 0.6 + i * 1.5);
        rail(3.9, 0, 0.54, 1.25);
        add(-8.9, 0, 0.62, 6, 3.6);
        break;
      case "PotTunnel":
        for (let i = -4; i <= 4; i++) {
          for (const sign of [-1, 1]) {
            add(sign * 4.8, i, 0.63, 3.6);
            add(sign * 3.8, i, 0.75, 5, 3.5);
          }
          rail(3, i, 0.62, 6.7, 5);
        }
        break;
      case "JamSpill":
        if (s > 1) this.ponds.push({ x, z, s });
        break;
      case "BerryFizz":
        rail(8, 0, 3.88, 4, -4);
        break;
      case "PicnicBasket":
        for (let i = -8; i <= 8; i += 2) rail(13.6, i, 1.1, 15);
        break;
      case "JamCookie":
        add(0, 0, 2.92, 1.14);
        break;
      case "Strawberry":
        add(0, 0, 2.53, 6);
        break;
      case "ClubStack":
        for (let i = -4; i <= 4; i += 2) rail(4, i, 1, 5.71);
        add(0, 0, 0.15, 12, 5.71);
        break;
      case "SweetThorn":
        add(0, 0, 0.63, 1.93);
        break;
      case "GrimOak":
        add(0, 0, 4.88, 49);
        break;
      case "WidowGate":
        rail(6.5, -0.4, 1.42, 12);
        for (const sign of [-1, 1]) add(6 * sign, 0, 2.4, 8);
        break;
      case "ThornSnag":
        add(0, 0, 0.79, 2.3);
        break;
      case "GhostCap":
      case "HexCap":
        if (s > 0.56) {
          add(0, 0, 0.27, 1.55);
          add(0, 0, 0.95, 2.44, 1.55);
        }
        break;
      case "SnareSilk":
        this.ponds.push({ x, z, s });
        break;
      case "WaxHill":
        add(0, 0, 3.53, 5.16);
        break;
      case "GiantSun":
        add(0.1, 0, 0.33, 10);
        break;
      case "Briar":
        add(0, 0, 0.82, 1.86);
        break;
      case "HoneyPool":
        this.ponds.push({ x, z, s });
        break;
      case "FloodCedar":
        add(0, 0, 5.55, 48);
        break;
      case "GiantLotus":
        add(0, 0, 1.31, 1.85);
        break;
      case "MarshFan":
        add(0, 0, 0.61, 4.2);
        break;
      case "AlderBridge":
        for (const side of [-1, 1]) rail(18.14, 1.89 * side, 0.12, 1);
        break;
      case "SkippingStone":
        add(0, 0, 0.79, 0.49);
        break;
      case "Basalt":
        add(0, 0, 0.86, 1.08);
        break;
      case "LilyPond":
        this.ponds.push({ x, z, s });
        break;
      case "HoneySkep":
        add(0, 0, 0.98, 1.98);
        break;
      case "BerryCottage":
        add(0, 0, 1.68, 2.4);
        add(0, 0, 2.08, 4.1, 2.4);
        break;
      case "Rock":
        add(0, 0, 0.57, 0.62);
        break;
      case "Toadstool":
        add(0, 0, 0.38, 0.77);
        break;
      case "Nut":
        add(0, 0, 0.8, 1.81);
        break;
      case "Shrub":
        add(0, 0, 1.02, 1.05);
        break;
      case "Tree":
        add(0, 0, 0.95, 10);
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 3; j++) {
            const a = (i * Math.PI) / 3,
              r = 1.09 + j * 0.38;
            add(
              Math.sin(a) * r,
              -Math.cos(a) * r,
              0.4 - j * 0.09,
              0.91 - j * 0.31,
            );
          }
        break;
      case "GreatOak":
        add(0, 0, 6.85, 34);
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 5; j++) {
            const a = (i * Math.PI) / 4,
              r = 6.67 + j * 0.855;
            add(
              Math.sin(a) * r,
              -Math.cos(a) * r,
              1.12 - 0.16 * j,
              2.88 - 0.62 * j,
            );
          }
        break;
      case "Fence":
        rail(1.33, 0, 0.105, 0.986);
        for (const a of [-1.134, 1.134]) add(a, 0, 0.131, 1.23);
        break;
      case "Lamppost":
        add(0, 0, 0.2, 3.54);
        break;
      case "RootArch":
        for (const sign of [-1, 1]) {
          add(5.58 * sign, 0, 1.36, 4.27);
          add(4.22 * sign, 0, 1.08, 5.75, 2.46);
        }
        rail(3.21, 0, 1.03, 7, 4.34);
        break;
      case "Workshop":
      case "BugLibrary":
      case "HatHouse":
      case "WispHouse":
        add(0, 0, 2.39, 3.58);
        add(0, 0, 3.12, 5.8, 3.04);
        rail(1.86, 2.69, 0.41, 1.17);
        rail(1.83, 2.7, 0.58, 3.14, 2.53);
        for (const a of [-1.8, 1.8]) add(a, 2.66, 0.125, 2.88);
        break;
      case "Noticeboard":
        rail(1.52, 0, 0.22, 3.62);
        break;
      case "SunBanner":
        add(0, 0, 0.1, 3.37);
        break;
      case "BlightHollow":
        rail(2.6, 0.41, 0.69, 4.32);
        break;
      case "Gate":
        rail(2.07, 0, 0.39, 4.96);
        break;
      case "Heartshroom":
        add(0, 0, 1, 2.34);
        add(0, 0, 1.75, 3.73, 2.19);
        break;
      case "Daisy":
      case "Buttercup":
      case "Cosmos":
      case "Aster":
        if (s < 0.6) break;
        add(0.056, 0, 0.074, 1.55);
        add(0, 0, 0.63, 1.77, 1.36);
        break;
    }
  }
  canPlant(p) {
    if (
      this.ponds.some(
        ({ x, z, s }) => Math.hypot(p.x - x, (p.z - z) / 0.8) < s * 1.1 + 0.68,
      )
    )
      return false;
    return !this.near(p, []).some(
      (a) => a.base < 2.8 && Math.hypot(a.x - p.x, a.z - p.z) < a.r + 0.8,
    );
  }
  near(p, towers) {
    const nearby =
      this.cells.get(Math.floor(p.x / 4) * 100 + Math.floor(p.z / 4)) || [];
    const solids = nearby.filter(
      (a) =>
        Math.abs(p.x - a.x) < a.r + 1.25 && Math.abs(p.z - a.z) < a.r + 1.25,
    );
    for (const t of towers) {
      if (Math.hypot(p.x - t.x, p.z - t.z) < 2.5)
        solids.push({
          x: t.x,
          z: t.z,
          r: 0.76,
          base: 0,
          top: 2.86 * (0.8 + 0.055 * t.level),
        });
    }
    return solids;
  }
}
export function resetJump(p) {
  Object.assign(p, {
    vy: 0,
    y: 0,
    grounded: true,
    grace: 0.1,
    buffer: 0,
    jumping: false,
    boosted: false,
    landing: 0,
    shadowY: 0,
  });
}
export function jump(p) {
  p.buffer = 0.14;
  p.jumping = true;
}
export function spring(p) {
  p.vy = 20.7;
  p.grace = p.buffer = 0;
  p.grounded = false;
  p.boosted = true;
}
const height = 1.48;
// Substeps keep a sprint from crossing narrow props, even on a slow frame.
export function move(p, world, dt, vx, vz, towers = []) {
  const solids = world.near(p, towers);
  const startX = p.x,
    startZ = p.z;
  const steps = Math.max(1, Math.ceil(dt * 120)),
    h = dt / steps;
  for (let n = 0; n < steps; n++) {
    if (p.buffer > 0 && p.grace > 0) {
      p.vy = 12.65;
      p.grounded = false;
      p.grace = p.buffer = 0;
      p.boosted = false;
    }
    p.buffer = Math.max(0, p.buffer - h);
    p.grace = Math.max(0, p.grace - h);
    p.landing = Math.max(0, p.landing - h);
    if (!p.jumping && !p.boosted && p.vy > 8.6) p.vy = 8.6;
    p.vy = Math.max(-27, p.vy - (p.vy > 0 ? 30 : 41) * h);
    const prev = p.y;
    p.y += p.vy * h;
    p.x += vx * h;
    p.z += vz * h;
    for (let pass = 0; pass < 2; pass++)
      for (const a of solids) {
        if (prev >= a.top - 0.001 || prev + height <= a.base) continue;
        const x = p.x - a.x,
          z = p.z - a.z,
          d = Math.hypot(x, z),
          min = radius + a.r;
        if (d < min) {
          p.x = a.x + (d ? x / d : 0) * min;
          p.z = a.z + (d ? z / d : 1) * min;
        }
      }
    p.x = Math.max(-world.bounds.x, Math.min(world.bounds.x, p.x));
    p.z = Math.max(-world.bounds.z, Math.min(world.bounds.z, p.z));
    let floor = 0;
    for (const a of solids) {
      if (Math.hypot(p.x - a.x, p.z - a.z) > a.r + radius - 0.017) continue;
      if (prev >= a.top - 0.001) floor = Math.max(floor, a.top);
      if (prev + height <= a.base && p.y + height > a.base) {
        p.y = a.base - height;
        p.vy = 0;
      }
    }
    p.shadowY = floor;
    p.grounded = p.y <= floor && p.vy <= 0;
    if (p.grounded) {
      if (p.vy < -4) p.landing = 0.13;
      p.vy = 0;
      p.y = floor;
      p.grace = 0.1;
      p.boosted = false;
    }
  }
  return Math.hypot(p.x - startX, p.z - startZ) > 0.0001;
}
// Visual turn only. Never feed facing back into movement velocity.
export function turnTowards(current, target, dt) {
  const diff = target - current;
  const arc = Math.atan2(Math.sin(diff), Math.cos(diff));
  return (
    current +
    Math.sign(arc) * Math.min(Math.abs(arc) * (1 - Math.exp(-19 * dt)), dt * 16)
  );
}
