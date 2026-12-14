import { maps, trailDistance } from "./game.js";

export function spiderwood(place) {
  const map = maps[3];
  let seed = 193;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const turn = () => random() * Math.PI * 2;
  place("WitchRoad", 0, 0);
  place("WidowGate", 0, -26.6, 1.12);
  place("Heartshroom", map.end.x, map.end.z, 1.2, -1.7);
  for (let i = 0; i < 42; i++) {
    const a = 2.4 * i;
    place(
      "GrimOak",
      Math.cos(a) * (68 + random() * 11),
      Math.sin(a) * (51 + random() * 10),
      1 + random() * 0.85,
      turn(),
      -3,
    );
  }
  for (const [x, z, s] of [
    [-13, -25, 1.35],
    [13, -32, 1.2],
    [-38, -33, 1.4],
    [37, -37, 1.42],
    [-29, 0, 1.08],
    [29, -10, 1.01],
    [-45, 26, 1.6],
    [-20, 27, 1.29],
    [13, 33, 1.23],
    [48, 5, 1.24],
    [3, -39, 1.65],
    [-54, -10, 1.32],
    [55, -23, 1.4],
    [-1, 39, 1.47],
  ]) {
    place("GrimOak", x, z, s, turn());
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4;
      const u = x + 6.6 * s * Math.sin(a),
        v = z + 6.6 * s * Math.cos(a);
      if (trailDistance({ x: u, z: v }, map) > 3.2)
        place(i % 3 ? "GhostCap" : "HexCap", u, v, 0.62 + random() * 1.28, a);
    }
  }
  for (const [x, z, h, s, a] of [
    [-11, -17, 9, 7, 0.55],
    [10, -20, 9, 7, -0.72],
    [0, -28, 18, 8, 0],
    [-34, -26, 11, 11, 0.42],
    [-44, 19, 10, 9, 2.1],
    [-29, 14, 12, 10, 3.04],
    [24, 28, 12, 10, 3.5],
    [47, -8, 11, 10, -1.45],
    [26, -26, 11, 8, -0.4],
    [-52, -3, 10, 10, 1.76],
    [4, 28, 9, 8, 2.8],
  ]) {
    place("HangingLace", x, z, s, a, h);
    for (const side of [-1, 1])
      place(
        "SilkPod",
        x + side * s * 0.58 * Math.cos(a),
        z - side * s * 0.58 * Math.sin(a),
        0.68 + random() * 0.48,
        a,
        h - 2 - random() * 3,
      );
  }
  for (const [x, z, s] of [
    [-8, 5, 3],
    [8, -6, 3.4],
    [2, 14, 2.9],
    [-22, -7, 3.2],
    [-33, 7, 3.3],
    [15, 9, 3],
    [29, 5, 3],
    [26, -16, 3.6],
    [-9, -15, 2.8],
    [43, 15, 3.8],
    [-35, -21, 3],
  ]) {
    place("SnareSilk", x, z, s, 0, 0.033);
  }
  for (let i = 0; i < 1250; i++) {
    const x = random() * 112 - 56,
      z = random() * 76 - 38;
    const d = trailDistance({ x, z }, map);
    if (d < 2.1 || Math.hypot(x - 1, z - 6) < 3.2) continue;
    if (i % 17 === 0 && d > 5)
      place("ThornSnag", x, z, 0.55 + random() * 0.72, turn());
    else if (i % 8 === 0) {
      for (let j = 0; j < 3; j++)
        place(
          i % 24 ? "GhostCap" : "HexCap",
          x + Math.sin(j * 2.1) * 0.52,
          z + Math.cos(j * 2.1) * 0.52,
          0.17 + random() * 0.38,
          turn(),
        );
    } else place("SickleFern", x, z, 0.3 + random() * 0.81, turn());
  }
}
