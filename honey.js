import { maps, trailDistance } from "./game.js";

export function honey(place) {
  const map = maps[2];
  let seed = 7501;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const turn = () => rand() * Math.PI * 2;
  place("AmberRoad", 0, 0);
  place("Heartshroom", 48, 20, 1.2, -1.32);
  place("BlightHollow", -51, 16, 1.5, 1.6);
  // A hanging queen's nest over the head of the airborne route.
  place("HiveSpire", -13, -43, 1.65, 0.15, 2);
  place("CrownComb", -22, -39, 1.52, 0.48, 1);
  place("CrownComb", -4, -41, 1.24, -0.25, 4);
  for (const [x, z, s] of [
    [-6, -15, 5.1],
    [-29, 11, 4.35],
    [9, -14, 5.8],
    [30, -8, 3.5],
    [17, 22, 6],
    [-44, -26, 7],
    [49, 1, 5],
    [-5, 31, 5],
  ]) {
    place("HoneyPool", x, z, s).scale.y = 1;
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        u = x + Math.sin(a) * s * 1.14,
        v = z + Math.cos(a) * s * 0.92;
      if (trailDistance({ x: u, z: v }, map) > 2)
        place(
          i % 3 ? "PollenBell" : "NectarShard",
          u,
          v,
          0.48 + (i % 5) * 0.13,
          a,
        );
    }
  }
  for (const [x, z, s, a] of [
    [-22, -7, 1.14, 0.6],
    [12, -24, 1.45, -0.08],
    [-43, 28, 1.2, 2],
    [49, -20, 1.3, -1.3],
    [6, 33, 1.2, 3],
  ]) {
    place("HiveSpire", x, z, s, a, 9);
    place("WildComb", x, z, s, a, 4.6);
  }
  // Faceted wax terraces under a forest canopy.
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4;
    place(
      "FloodCedar",
      Math.cos(a) * 84,
      Math.sin(a) * 67,
      1.35 + rand() * 1.6,
      turn(),
      -3,
    );
  }
  for (const side of [-1, 1]) {
    for (let i = -9; i <= 9; i++) {
      const o = place(
        "WaxHill",
        i * 6.9,
        side * (45 + rand() * 4),
        1.58,
        0,
        -1,
      );
      o.scale.y = 1.2 + rand() * 2.9;
      if (i % 2)
        place(
          "GiantSun",
          i * 6.9,
          side * 46,
          1.6 + rand(),
          side === 1 ? 3 : 0.1,
          o.scale.y * 5 - 2,
        );
    }
    for (let i = -5; i <= 5; i++) {
      const o = place("WaxHill", side * (63 + rand() * 3), i * 8, 1.65, 0, -2);
      o.scale.y = 1.6 + rand() * 2;
    }
  }
  for (const [x, z, s] of [
    [-44, 3, 1.4],
    [-28, -9, 1],
    [-20, 30, 1.2],
    [-7, 21, 0.88],
    [4, -23, 1.2],
    [32, -30, 1.3],
    [48, 10, 1],
    [23, 30, 1],
    [-43, -16, 1.3],
  ]) {
    place("WaxHill", x, z, s, 0, -1.5);
    place("WildComb", x, z, s, turn(), 5 * s - 1.6);
    place("GiantSun", x + 1, z - 1, s * 1.54, turn(), 5 * s - 1.8);
  }
  for (const [x, z] of [
    [-16, -5],
    [-4, -23],
    [5, -10],
    [-5, 8],
    [12, 16],
    [29, -10],
    [22, 10],
    [-31, 16],
    [-44, -5],
    [44, 6],
    [41, 27],
    [-23, -27],
  ]) {
    place("GiantSun", x, z, 1.04 + rand() * 0.64, rand() * 1.4 - 0.7);
  }
  for (let i = 0; i < 1150; i++) {
    const x = rand() * 109 - 54,
      z = rand() * 74 - 37;
    const d = trailDistance({ x, z }, map);
    if (d < 2.1 || Math.hypot(x - 4, z - 10) < 2.5) continue;
    if (i % 11 === 0 && d > 5)
      place("Briar", x, z, 0.56 + rand() * 0.9, turn());
    else
      place(
        i % 8 === 0 ? "PollenBell" : "HoneyTuft",
        x,
        z,
        0.32 + rand() * 0.79,
        turn(),
      );
  }
  for (const [x, z] of [
    [-1, 5],
    [0, 9],
    [9, 9],
    [8, 14],
    [-10, 1],
    [5, -5],
    [-5, 4],
    [12, -2],
    [2, 16],
  ]) {
    for (let i = 0; i < 13; i++) {
      const u = x + Math.sin(i * 2.4) * i * 0.12,
        v = z + Math.cos(i * 2.4) * i * 0.12;
      if (trailDistance({ x: u, z: v }, map) > 2.35)
        place(
          i % 5 === 0 ? "NectarShard" : i % 3 ? "HoneyTuft" : "PollenBell",
          u,
          v,
          0.5 + rand() * 0.59,
          turn(),
        );
    }
  }
  for (let i = 4; i < map.routes[0].sections.length; i += 6) {
    const { a, dx, dz } = map.routes[0].sections[i];
    place("WayArrow", a.x, a.z, 0.91, Math.atan2(-dx, -dz), 0.061);
  }
}
