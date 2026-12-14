import { maps, trailDistance, inJam } from "./game.js";

export function picnic(place) {
  const map = maps[4];
  let seed = 127;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const turn = () => rand() * Math.PI * 2;
  place("Gingham", 0, 0);
  place("BiscuitTrail", 0, 0);
  place("PicnicBasket", 0, -41, 1);
  place("Heartshroom", map.end.x, map.end.z, 1.14, -1.9);
  // Four biscuits support each end of the can above the trail.
  for (const x of [-7, 7])
    for (let i = 0; i < 4; i++)
      place("JamCookie", x, -8, 1, i * 0.73, i * 1.14);
  place("BerryFizz", 0, -8, 1, 0, 8.52);
  // Each landing is one jump higher than the last.
  for (const [x, z, sign] of [
    [-21, -26, 1],
    [27, 25, -1],
  ]) {
    place("ClubStack", x, z, 1, sign < 0 ? Math.PI : 0);
    for (let i = 0; i < 4; i++) {
      const dx = [8, 12.4, 11.8, 7.5][i],
        dz = [7.8, 5.4, 0.72, -1.1][i];
      for (let j = 0; j <= i; j++)
        place(
          "JamCookie",
          x + dx * sign,
          z + dz * sign,
          0.8,
          turn(),
          j * 0.912,
        );
    }
  }
  for (const [x, z, s] of [
    [-32, -2, 1.47],
    [-14, -9, 1.22],
    [-11, -14, 0.95],
    [14, -9, 1.22],
    [12, -16, 1.03],
    [-37, 24, 1.8],
    [-44, 21, 1.09],
    [-5, 12, 1.12],
    [40, 3, 1.23],
    [44, 23, 1.3],
    [15, -29, 1.45],
    [-42, -26, 1.37],
    [39, -19, 1.32],
    [-7, 31, 1.63],
  ]) {
    place("Strawberry", x, z, s, turn());
    for (let j = 0; j < 7; j++) {
      const a = turn(),
        u = x + 3.45 * s * Math.cos(a),
        v = z + 3.45 * s * Math.sin(a);
      if (trailDistance({ x: u, z: v }, map) > 2.75)
        place("SweetThorn", u, v, 0.42 + rand() * 0.71, a);
    }
  }
  for (const { x, z, s } of map.jam) {
    place("JamSpill", x, z, s, 0, 0.012).scale.y = 1;
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4;
      place(
        "JamSpill",
        x + Math.cos(a) * s,
        z + Math.sin(a) * s * 0.8,
        0.18 + rand() * 0.54,
        0,
        0.006,
      ).scale.y = 0.38;
    }
  }
  for (let i = 0; i < 41; i++) {
    const a = 2.4 * i;
    place(
      "GrimOak",
      Math.cos(a) * 82,
      Math.sin(a) * 65,
      1.12 + rand() * 0.91,
      turn(),
      -4,
    );
  }
  for (const sign of [-1, 1]) {
    for (let i = -11; i <= 11; i++) {
      place("WildBlade", i * 5.2, sign * 44, 1.2 + rand() * 1.5, turn(), -0.3);
      if (i % 3 === 0)
        place(
          "GiantSun",
          i * 5.2,
          sign * 49,
          2.4 + rand(),
          sign < 0 ? 0.3 : 3,
          -1,
        );
    }
    for (let i = -8; i <= 8; i++)
      place("WildBlade", sign * 60, i * 5.1, 1 + rand() * 2.2, turn(), -0.4);
  }
  for (let i = 0; i < 440; i++) {
    const x = rand() * 110 - 55,
      z = rand() * 77 - 38;
    if (trailDistance({ x, z }, map) < 2.15 || inJam({ x, z }, map)) continue;
    place("Crumb", x, z, 0.35 + rand() * 0.89, turn());
  }
}
