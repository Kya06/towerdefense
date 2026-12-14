import { riverX, lakeWidth, maps, trailDistance } from "./game.js";
export function creek(place) {
  const map = maps[1];
  let seed = 873;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const turn = () => random() * Math.PI * 2;
  place("CreekWater", 0, 0);
  place("CreekPaths", 0, 0);
  place("CreekFalls", -4, -47, 2.1);
  place("FallenBough", -4, -30, 1.05, 0.06);
  // Tall exposed buttresses surround the lake, with a second layer seen through the mist.
  for (let i = 0; i < 32; i++) {
    const a = 2.4 * i;
    place(
      "FloodCedar",
      Math.cos(a) * 83,
      Math.sin(a) * 67,
      1 + random() * 0.72,
      turn(),
      -3,
    );
  }
  for (let i = -9; i <= 9; i++) {
    const x = -4 + i * 6.6;
    const cliff = place(
      "Basalt",
      x,
      -51 - random() * 3,
      7 + random() * 2,
      turn(),
    );
    cliff.scale.y = Math.abs(i) < 2 ? 22 : 14 + random() * 16;
    if (i % 2 === 0)
      place(
        "FloodCedar",
        x,
        -50,
        1.15 + random() * 0.52,
        turn(),
        cliff.scale.y * 0.76,
      );
  }
  for (const s of [-1, 1]) {
    const z = s * 13;
    place("AlderBridge", riverX(z), z);
    place("BlightHollow", -53, 21 * s, 1.25, Math.PI / 2);
    for (let j = 0; j < 7; j++) {
      const x = -4 + s * (11 + j * 2.7);
      const rock = place(
        "Basalt",
        x,
        -42 + random() * 2,
        3.8 + random() * 2,
        turn(),
      );
      rock.scale.y = j < 2 ? 19 - j * 5 : 4 + random() * 9;
    }
    for (let j = 0; j < 7; j++)
      place(
        "FloodCedar",
        s * (62 + random() * 4),
        -46 + j * 14,
        1 + random() * 0.7,
        turn(),
      );
    for (let j = 0; j < 95; j++) {
      const z = random() * 78 - 39;
      if (Math.abs(Math.abs(z) - 13) < 3 || Math.abs(z) < 3) continue;
      const x = riverX(z) + s * (lakeWidth(z) + random() * 1.75 - 1);
      if (trailDistance({ x, z }, map) < 3 || Math.hypot(x + 23, z + 4) < 6)
        continue;
      place("SkippingStone", x, z, 0.47 + random() * 1.32, turn());
      if (j % 8 === 0)
        place("MarshFan", x + s, z, 0.6 + random() * 0.73, turn());
      if (j % 5 === 0)
        place("CreekIris", x + s * 1.6, z, 0.84 + random() * 1.15, turn());
    }
  }
  for (const [x, z, r] of [
    [-14, -23, 1.16],
    [3, -22, 1.3],
    [-1, -6, 0.82],
    [8, -4, 1.1],
    [-12, 6, 1.07],
    [3, 7, 0.8],
    [-15, 22, 1.17],
    [2, 24, 1.4],
    [-5, 32, 1.25],
    [-8, -29, 0.67],
    [-10, -9, 0.64],
  ]) {
    place("RaftLeaf", x, z, r, turn(), 0.035);
    place("GiantLotus", x, z, r, turn(), 0.19);
  }
  for (let i = -11; i <= 11; i++)
    place(
      "SkippingStone",
      -4 + i * 1.71,
      0.56 * Math.sin(i * 0.7),
      1 + random() * 0.22,
      turn(),
    );
  for (const [x, z, r] of [
    [-33, -35, 1.4],
    [24, -31, 1.35],
    [-54, -5, 1.2],
    [15, 34, 1.42],
    [-41, 37, 1.35],
    [38, 33, 1.5],
    [-5, 46, 1.45],
    [52, -35, 1.36],
    [-22, 40, 1.1],
  ]) {
    place("FloodCedar", x, z, r, turn());
    for (let j = 0; j < 17; j++) {
      const a = turn(),
        u = x + 9 * r * Math.sin(a),
        v = z + 9 * r * Math.cos(a);
      if (trailDistance({ x: u, z: v }, map) > 4)
        place(
          j % 4 ? "CreekIris" : "MarshFan",
          u,
          v,
          r * (0.62 + random() * 0.88),
          turn(),
        );
    }
  }
  place("Heartshroom", map.end.x, map.end.z, 1, -2.8);
  for (const lane of map.routes) {
    let gap = 1;
    for (let i = 0; i < lane.sections.length; i++) {
      if (lane === map.routes[1] && i >= 160) break;
      const { a, len, dx, dz } = lane.sections[i];
      gap -= len;
      if (gap <= 0) {
        if (Math.abs(a.x - riverX(a.z)) > 18.8)
          place("WayArrow", a.x, a.z, 0.86, Math.atan2(-dx, -dz), 0.044);
        gap += 5;
      }
    }
  }
  for (let i = 0; i < 2100; i++) {
    const x = random() * 112 - 56,
      z = random() * 76 - 38;
    if (
      Math.abs(x - riverX(z)) < lakeWidth(z) + 1 ||
      trailDistance({ x, z }, map) < 1.76
    )
      continue;
    if (i < 580)
      place(
        "MossPatch",
        x,
        z,
        random() * 2.2 + 0.63,
        turn(),
        0.002 + random() * 0.008,
      );
    else if (i % 19 === 0 && Math.hypot(x + 23, z + 4) > 7)
      place("CreekIris", x, z, 0.52 + random() * 1.13, turn());
    else place(i % 4 ? "Grass" : "Fern", x, z, 0.45 + random() * 0.77, turn());
  }
}
