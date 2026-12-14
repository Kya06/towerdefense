import { trail, trailDistance, field } from "./game.js";

export function meadow(place) {
  // Independent seed keeps collisions and plantable areas stable across sky changes.
  let seed = 1500904791;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const turn = () => rand() * Math.PI * 2;
  const pick = (a) => a[Math.floor(rand() * a.length)];
  const flowers = ["Daisy", "Cosmos", "Buttercup", "Aster"];
  const ponds = [
    [-11, -2, 4.55],
    [7, -6, 4.1],
    [25, -13, 5.9],
    [-26, 15, 5.6],
    [19, 8, 2.77],
  ];
  const wet = (x, z) =>
    ponds.some(([u, v, r]) => Math.hypot(x - u, (z - v) / 0.8) < 1.07 * r);
  function bed(x, z, size = 1) {
    const flower = pick(flowers);
    for (let i = 0; i < 5; i++) {
      const a = turn(),
        r = rand() * 2.2;
      place(
        i === 2 ? pick(flowers) : flower,
        x + r * Math.cos(a),
        z + r * Math.sin(a),
        size * (0.6 + rand() * 1.34),
        turn(),
      );
    }
    for (let j = 0; j < 7; j++)
      place(
        "Fern",
        x + rand() * 4 - 2,
        z + rand() * 3 - 1,
        0.61 + rand() * 0.82,
        turn(),
      );
  }
  function fence(x, z, n, angle) {
    for (let j = 0; j < n; j++) {
      place("Fence", x, z, 1, angle);
      if (!j)
        place(
          "SunBanner",
          x - 1.32 * Math.cos(angle),
          z + 1.32 * Math.sin(angle),
          1,
          angle,
        );
      x += 2.6 * Math.cos(angle);
      z -= 2.6 * Math.sin(angle);
    }
  }
  // Stagger the skyline so the hilltops have gaps and silhouettes at all angles.
  for (let i = 0; i < 32; i++) {
    const a = i * 2.4,
      r = rand() * 9;
    place(
      "FarHill",
      Math.cos(a) * (70 + r),
      Math.sin(a) * (63 + r),
      13 + rand() * 8,
      turn(),
      -3,
    );
    const x = Math.cos(a) * (49 + r),
      z = Math.sin(a) * (38 + r),
      size = 0.96 + rand() * 1.6,
      heading = turn();
    // Leave open sky around the mill sails.
    if (z > -26 || x < -31 || x > -6) place("Tree", x, z, size, heading);
  }
  for (const [x, z, r] of [
    [-21, -36, 10],
    [-39, -34, 10],
    [2, -39, 15],
    [29, -36, 13],
    [50, -8, 13],
    [51, 19, 15],
    [25, 37, 12],
    [-8, 40, 15],
    [-32, 38, 12],
    [-50, 7, 13],
    [-50, -17, 13],
  ])
    place("Hill", x, z, r, 0, -1.7);
  place("HoneyMill", -21, -34, 0.93, 0, 3.17);
  for (let i = 0; i < 58; i++) {
    const a = i * 2.4;
    const side = i % 2 ? -1 : 1;
    const x = i % 4 < 2 ? side * (39 + rand() * 4) : Math.sin(a) * 39;
    const z = i % 4 < 2 ? Math.sin(a) * 28 : side * (28 + rand() * 4);
    if ((x < -13 && x > -31 && z < -23) || (x < -35 && z < -8 && z > -19))
      continue;
    if (i % 3 === 0) place("Tree", x, z, 1 + rand() * 1.8, turn());
    else if (i % 3 === 1) bed(x, z, 1.8);
    for (let j = 0; j < 5; j++)
      place(
        j === 0 ? "Rock" : "Shrub",
        x + rand() * 6 - 3,
        z + rand() * 4 - 2,
        0.98 + rand() * 1.9,
        turn(),
      );
  }
  // A mill field, an apiary, and two clusters of mushroom homes.
  for (const [x, z, k] of [
    [-40, -22, 1.35],
    [-9, -25, 1.1],
    [-34, 10, 1.12],
    [-29, 22, 1.85],
    [2, -24, 1.25],
    [22, -21, 1.4],
    [32, -4, 1.62],
    [31, 21, 1.44],
    [8, 5, 1.15],
    [-12, 21, 1.52],
  ]) {
    place("Tree", x, z, k, turn());
    bed(x + 1.55, z + 0.62, 1.15);
    for (let j = 0; j < 5; j++) {
      const a = turn();
      place(
        j === 0 ? "Nut" : "Toadstool",
        x + 2.7 * Math.cos(a),
        z + 2.7 * Math.sin(a),
        0.58 + rand() * 0.92,
        turn(),
      );
    }
  }
  for (const [x, z, k, a] of [
    [-32, -22, 1.12, 0.32],
    [-28, -24, 0.77, -0.5],
    [-14, -21, 0.9, -0.6],
    [33, -15, 1.25, -1.65],
    [32, -9, 0.92, -1.3],
    [-15, 18, 1.04, 2.26],
    [-8, 20, 1.32, 3.43],
    [12, 23, 0.84, 3.1],
    [17, 22, 1.12, 3.6],
  ]) {
    place("BerryCottage", x, z, k, a);
    place("Lamppost", x + 2.2, z + 1, 0.75, a);
  }
  for (const [x, z] of [
    [-35, -4],
    [27, -3],
    [7, 2],
    [-1, -22],
    [-22, 22],
  ]) {
    for (let i = 0; i < 3; i++)
      place(
        "HoneySkep",
        x + (i - 1) * 1.75,
        z + (i === 1 ? -1 : 0),
        0.7 + rand() * 0.29,
        turn(),
      );
    bed(x - 1, z + 2);
  }
  for (const [x, z, n, a] of [
    [-29, -20, 5, 0.12],
    [-11, -18, 4, 0.27],
    [-35, 6, 3, -0.48],
    [19, -22, 3, -0.45],
    [27, -19, 4, 0.19],
    [30, -1, 3, 0.18],
    [-18, 15, 4, -0.23],
    [10, 21, 4, 0.19],
    [31, 15, 3, -0.7],
  ])
    fence(x, z, n, a);
  for (const [x, z, w] of [
    [-24, -24, 12],
    [-7, -23, 7],
    [20, -24, 10],
    [25, 23, 11],
    [-20, 19, 6],
  ]) {
    for (let i = 0; i < w * 8; i++)
      place(
        "Wheat",
        x + (rand() - 0.5) * w,
        z + rand() * 4 - 2,
        0.78 + rand() * 0.75,
        turn(),
      );
  }
  for (const [x, z, r] of ponds) {
    place("LilyPond", x, z, r);
    for (let j = 0; j < 6; j++) {
      const a = turn();
      place(
        "Lily",
        x + 0.5 * r * Math.cos(a),
        z + 0.39 * r * Math.sin(a),
        0.52 + rand() * 0.48,
        turn(),
        0.041 * r,
      );
    }
    for (let j = 0; j < 21; j++) {
      const a = turn(),
        d = r * (1 + 0.09 * Math.sin(3 * a) + 0.038 * Math.sin(7 * a));
      place(
        j % 3 ? "Reeds" : "Rock",
        x + 0.94 * d * Math.cos(a),
        z + 0.75 * d * Math.sin(a),
        0.63 + rand() * 0.85,
        turn(),
      );
    }
  }
  for (const [x, z] of [
    [-38, -8],
    [-30, -20],
    [-14, -18],
    [-23, 9],
    [-8, 3],
    [0, -7],
    [6, -22],
    [23, -5],
    [29, -18],
    [33, 7],
    [24, 21],
    [14, 7],
    [3, 9],
    [-7, 16],
    [-19, 12],
    [-32, 13],
  ])
    bed(x, z, 1.34);
  place("Trail", 0, 0);
  const start = trail[0],
    end = trail.at(-1);
  place("BlightHollow", start.x - 0.91, start.z, 1.16, Math.PI / 2);
  place("RootArch", -5, -7, 0.74, 0.1);
  place("RootArch", 25.8, 3, 0.84, 1.13);
  place("Heartshroom", end.x, end.z, 1, Math.PI);
  for (const s of [-1, 1]) {
    place("SunBanner", end.x + s * 2.47, end.z + 1.2, 1, -s * 0.2);
    bed(end.x + s * 3.9, end.z + 2.65, 1.23);
  }
  let next = 2.3;
  for (let i = 1; i < trail.length; i++) {
    const { x, z } = trail[i - 1],
      dx = trail[i].x - x,
      dz = trail[i].z - z,
      len = Math.hypot(dx, dz),
      u = dx / len,
      v = dz / len;
    if (next < len) {
      place(
        "WayArrow",
        x + u * next,
        z + v * next,
        0.98,
        Math.atan2(-u, -v),
        0.052,
      );
      next += 5.8;
    }
    next -= len;
    for (const side of [-1, 1]) {
      if (rand() < 0.43) continue;
      const offset = side * (1.34 + rand() * 0.41);
      place(
        rand() < 0.5 ? "Waystone" : "Grass",
        x + offset * v,
        z - offset * u,
        0.32 + rand() * 0.57,
        turn(),
        0.019,
      );
    }
  }
  for (let i = 0; i < 3600; i++) {
    const x = (rand() * 2 - 1) * field.x,
      z = (rand() * 2 - 1) * field.z;
    if (wet(x, z) || trailDistance({ x, z }) < 1.6) continue;
    if (i < 680) {
      const m = place(
        i % 3 ? "SunPatch" : "MossPatch",
        x,
        z,
        0.56 + rand() * 2.2,
        turn(),
        0.002 + rand() * 0.008,
      );
      m.scale.z *= 0.54;
    } else if (i % 6 === 0) {
      for (let j = 0; j < 3; j++)
        place(
          "Flower" + (i % 3),
          x + rand() * 0.39,
          z + rand() * 0.37,
          0.21 + rand() * 0.35,
          turn(),
        );
    } else place("Grass", x, z, 0.29 + rand() * 0.51, turn());
  }
}
