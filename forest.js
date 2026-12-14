import {
  portalStone,
  sites,
  barriers,
  oak,
  springs,
  villageBounds,
  plaza,
} from "./hub.js";

// Keep one shared list of paved samples for the path and its planting margin.
export function village(emit, rand) {
  // Reserve the visible spread of a plant, not just its walk collider.
  // Large landmarks get hand-placed first. Ground details fill the gaps.
  const spread = {
    GreatOak: 19.3,
    Tree: 4.65,
    RootArch: 7.2,
    WateringCan: 10,
    PotTunnel: 7,
    Strawberry: 3,
    JamCookie: 3,
    Springcap: 1.1,
    Workshop: 4,
    Gate: 2.6,
    HatHouse: 4,
    WispHouse: 4,
    BugLibrary: 4,
    Noticeboard: 2,
    Lamppost: 1.4,
    Fence: 1.4,
    Nut: 1,
    GiantSun: 3.65,
    Shrub: 1.15,
    Rock: 0.7,
    Toadstool: 0.44,
    Fern: 1.5,
    Daisy: 0.95,
    Aster: 0.95,
    Cosmos: 0.95,
    Buttercup: 0.95,
  };
  const occupied = [];
  function place(name, x, z, size = 1, angle = 0, y = 0) {
    if (spread[name]) occupied.push([x, z, spread[name] * size]);
    return emit(name, x, z, size, angle, y);
  }
  const paths = [];
  function road(points, width = 2.15) {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        [u, v] = points[i];
      const count = Math.ceil(Math.hypot(u - x, v - z) / 0.76);
      for (let j = 0; j < count; j++) {
        const a = x + ((u - x) * j) / count,
          b = z + ((v - z) * j) / count;
        const m = place(
          "Paving",
          a,
          b,
          width * (1 + rand() * 0.1),
          rand() * 6,
          rand() * 0.011,
        );
        m.scale.y = 0.74;
        paths.push([a, b, width]);
      }
    }
  }
  // A broad walking ring links each counter without crossing its trigger.
  const ring = Array.from({ length: 49 }, (_, i) => {
    const a = (i * Math.PI) / 24;
    return [plaza.x + Math.sin(a) * 11.5, plaza.z + Math.cos(a) * 11.5];
  });
  road(ring, 4.65);
  road(
    [
      [0, 37],
      [0, plaza.z],
      [0, -10],
    ],
    4.25,
  );
  for (const s of [-1, 1]) {
    const lane = (points, width = 3.8) =>
      road(
        points.map(([x, z]) => [s * x, z]),
        width,
      );
    lane(
      [
        [0, 11.5],
        [12, -1.7],
      ],
      3.7,
    );
    lane(
      [
        [0, plaza.z],
        [11, s < 0 ? 5.85 : 3],
        [24, s < 0 ? 5.85 : 2],
        [34, 2],
        [37, 10],
        [46, 12],
      ],
      4.2,
    );
    lane(
      [
        [24, 2],
        [29, -9],
        [38, -12],
        [46, -9],
      ],
      4.2,
    );
    lane([
      [0, -5],
      [8, -4],
      [14, -12],
      [18, -16],
      [29, -9],
    ]);
    lane([
      [18, -16],
      [16, -26],
      [13, -34],
      [0, -39],
    ]);
    lane(
      [
        [0, 37],
        [17, 36],
        [28, 32],
        [35, 27],
        [46, 20],
        [46, -21],
        [39, -30],
        [23, -37],
        [10, -40],
        [0, -39],
      ],
      4.1,
    );
    lane([
      [17, 36],
      [14, 26],
      [10, 17],
    ]);
    lane([
      [16, -26],
      [24, -29],
      [39, -30],
    ]);
    lane([
      [35, 27],
      [39, 19],
      [34, 2],
    ]);
  }
  const center = place("Paving", plaza.x, plaza.z, 7.8);
  center.scale.y = 0.95;
  center.scale.z /= 0.8;
  place("SunDial", plaza.x, plaza.z, 1.5, 0, 0.03);
  place(
    "StarGate",
    portalStone.x,
    portalStone.z,
    portalStone.scale,
    portalStone.angle,
    -0.08,
  );
  for (let i = 0; i < paths.length; i += 3) {
    const [x, z, width] = paths[i];
    if (
      Math.hypot(x, z - plaza.z) < 5 ||
      Math.hypot(x - portalStone.x, z - portalStone.z) < portalStone.edge
    )
      continue;
    place(
      "Waystone",
      x + Math.sin(i * 3.1) * width * 0.61,
      z + 0.41 * Math.cos(i),
      0.62 + 0.31 * Math.sin(i * 0.65),
      i * 0.35,
      0.016,
    );
  }
  place("GreatOak", oak.x, oak.z, 1.17);
  for (const [i, a] of sites.entries()) {
    const b = barriers[i + 1];
    place(a.model, b.x, b.z, a.scale, a.angle);
  }
  for (const a of springs) place("Springcap", a.x, a.z, 1.05);
  // The garden is built at human scale around the mushroom-sized market.
  place("WateringCan", -25, 22, 1.27, 0.35);
  place("PotTunnel", 46, 0, 1.26);
  place("Strawberry", 24, 22, 2.15, 0.3);
  place("JamCookie", 30, 24, 0.85);
  for (const s of [-1, 1]) {
    place("RootArch", s * 46, -19, 1.42);
    place("Tree", s * 30, 44, 3.2, 1);
    place("Tree", s * 52, 33, 3.6, 2);
    for (const [x, z] of [
      [16, 16],
      [28, 8],
      [23, -18],
      [34, -16],
      [40, 16],
      [42, -14],
      [47, -28],
      [28, -31],
      [10, -32],
      [6, 20],
      [10, 32],
      [33, 32],
    ]) {
      place("Lamppost", s * x, z, 1.3, s === 1 ? Math.PI : 0);
    }
    for (const [x, z, a] of [
      [28, 12, 0.045],
      [31, 11.84, 0.076],
      [20, 32, 0.25],
    ]) {
      place("Fence", s * x, z, 1.029, s * a);
    }
    for (const [x, z, size] of [
      [22, -22, 3.1],
      [6, 30, 2.4],
      [53, 12, 4],
    ]) {
      place("Nut", s * x, z, size, s);
    }
    for (const [x, z, size] of [
      [31, -23, 1.85],
      [7, 42, 1.65],
    ]) {
      place("GiantSun", s * x, z, size, -s * 0.34);
    }
  }
  // Wrap the rectangular play area without blocking the outer walking lane.
  for (const s of [-1, 1]) {
    for (const side of [true, false]) {
      const along = side ? villageBounds.z : villageBounds.x;
      const edge = side ? villageBounds.x : villageBounds.z;
      for (let i = -along, row = 0; i <= along; i += 4.6, row++) {
        const border = (name, d, size) =>
          place(
            name,
            side ? s * (edge + d) : i,
            side ? i : s * (edge + d),
            size,
            rand() * 6,
          );
        border(
          rand() > 0.24 ? "Shrub" : "Rock",
          2.3 + rand() * 1.1,
          2.2 + rand() * 1.05,
        );
        if (row % 4 === 1) border("Tree", 21 + rand() * 4, 3.4 + rand() * 0.6);
      }
    }
  }
  const flowers = ["Daisy", "Cosmos", "Aster", "Buttercup"];
  // Big blooms stand alone so their petals stay clear of roofs and crowns.
  for (const [name, x, z, size] of [
    ["Cosmos", -26, -6.5, 5.7],
    ["Daisy", 24, -6, 5.1],
    ["Aster", -35, 13, 4.2],
    ["Buttercup", 34, 17, 4.4],
    ["Daisy", -53, -8, 5.8],
    ["Cosmos", 53, -9, 5.5],
    ["Cosmos", -24, -43, 5.7],
    ["Daisy", 24, -43, 5.7],
  ])
    place(name, x, z, size, -Math.sign(x) * 0.4);

  for (let j = 0; j < 3400; j++) {
    const x = (rand() * 2 - 1) * villageBounds.x,
      z = (rand() * 2 - 1) * villageBounds.z;
    if (Math.hypot(x, z - plaza.z) < plaza.radius + 6) continue;
    const [name, size] =
      j < 180
        ? [flowers[j % 4], 1.4 + rand() * 2.2]
        : j < 400
          ? ["Fern", 0.65 + rand() * 0.9]
          : j < 650
            ? ["Toadstool", 1.2 + rand() * 1.9]
            : j < 950
              ? [flowers[j % 4], 0.55 + rand() * 0.75]
              : j < 1250
                ? [rand() < 0.5 ? "Shrub" : "Rock", 0.7 + rand() * 0.85]
                : ["Grass", 0.6 + rand() * 1.34];
    const radius = (spread[name] ?? 0.15) * size;
    if (
      paths.some(
        ([a, b, w]) => (x - a) ** 2 + (z - b) ** 2 < (w + radius + 0.65) ** 2,
      )
    )
      continue;
    if (
      occupied.some(
        ([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < (r + radius + 0.3) ** 2,
      )
    )
      continue;
    place(name, x, z, size, rand() * 6);
  }
}
