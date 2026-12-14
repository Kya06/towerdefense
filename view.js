import { picnic } from "./picnic.js";
import { spiderwood } from "./spiderwood.js";
import { honey } from "./honey.js";
import { creek } from "./creek.js";
import { riverX, lakeWidth, onBridge, inLake } from "./game.js";
import { Terrain, turnTowards } from "./movement.js";
export let terrain;
import { meadow } from "./meadow.js";
import { village } from "./forest.js";
import { enchantGate } from "./portal.js";
import { buttons, stock, circles, portalStone, sites, inFront } from "./hub.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { dist, effectiveRange, campaignStars } from "./game.js";

const files = import.meta.glob(
  [
    "./models/*.glb",
    "!./models/* L[2-6]*.glb",
    "./models/nursery/*.glb",
    "./models/fauna/*.glb",
    "!./models/{Blight Ant,Armored Beetle,King Slug,RiverShell,CreekCrown,Blight Wasp,Queen Wasp,Sugar Raider,Ant Emperor}.glb",
  ],
  {
    query: "?url",
    import: "default",
    eager: true,
  },
);
const renderer = new T.WebGLRenderer({
  antialias: true,
  alpha: true,
  canvas: document.querySelector("canvas"),
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = T.SRGBColorSpace;
const world = new T.Scene(),
  camera = new T.PerspectiveCamera(51, 1, 0.1, 115);
const sky = 0x9fe5ff;
world.background = new T.Color(sky);
world.fog = new T.FogExp2(0xbdebd8, 0.024);
const templates = {},
  material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
  });
const loader = new GLTFLoader();
let walker, cycle, mixer, stride;
const moths = [],
  currents = [];
let sails;
function animateGuardian(scene, clips) {
  // The GLB contains one Blender action per limb, sampled on the same timeline.
  walker = scene;
  cycle = new T.AnimationClip(
    "Walk",
    -1,
    clips.flatMap((c) => c.tracks),
  );
  for (const name of ["ArmL", "ArmR", "BootL", "BootR", "Coat"]) {
    const part = scene.getObjectByName(name);
    part.quaternion.identity();
    if (name.startsWith("Boot")) part.position.z = 0;
    if (name === "Coat") part.position.set(0, 0.42, 0);
  }
  mixer = new T.AnimationMixer(scene);
  stride = mixer.clipAction(cycle).setEffectiveWeight(0).play();
}
export const form = (t, level, path = "") =>
  t.name + " L" + level + (level > 3 ? path : "");

// The same turf palette is painted by turf() in the Blender generator.
// Only recolor the moss and earth at ground level, leaving all foliage intact.
const soilColors = [0x915037, 0x78b632, 0xadde39, 0x52ac35, 0x90c32d].map(
  (hex) => new T.Color(hex),
);
const bases = {
  A: [0x94501c, 0xf4a322, 0xffdf68, 0xe68c14, 0xffbe22],
  B: [0x095b64, 0x12c6b4, 0x77fce2, 0x00a29c, 0x39e8db],
};
function paintedBase(mesh, path) {
  const g = mesh.geometry,
    stage = mesh.clone();
  const geometry = new T.BufferGeometry();
  // Only the color buffer varies between upgrade paths.
  for (const [key, value] of Object.entries(g.attributes))
    geometry.setAttribute(key, value);
  const colors = g.attributes.color.clone(),
    pos = g.attributes.position;
  const color = new T.Color(),
    paint = bases[path].map((hex) => new T.Color(hex));
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0.431) continue;
    color.fromBufferAttribute(colors, i);
    const k = soilColors.findIndex(
      (c) =>
        Math.abs(color.r - c.r) +
          Math.abs(color.g - c.g) +
          Math.abs(color.b - c.b) <
        0.002,
    );
    if (k >= 0) colors.setXYZ(i, paint[k].r, paint[k].g, paint[k].b);
  }
  geometry.setAttribute("color", colors);
  stage.geometry = geometry;
  return stage;
}
function attachWings(model) {
  for (const sign of [-1, 1]) {
    const wing = templates.WaspWing.clone();
    wing.position.set(0.32 * sign, 1.26, -0.05);
    wing.scale.x = sign;
    wing.rotation.z = sign * 0.43;
    model.add(wing);
  }
}
// Keep path colors on the soil, and the original face and highlights.
const originals = new WeakMap();
function starlight(mesh, on) {
  const {color, position} = mesh.geometry.attributes;
  if (!originals.has(color)) originals.set(color, color.array.slice());
  color.array.set(originals.get(color));
  if (on) for (let i = 0; i < color.count; i++) {
    if (position.getY(i) < 0.44) continue;
    const r = color.getX(i), g = color.getY(i), b = color.getZ(i);
    const v = Math.max(r,g,b);
    if (v < 0.055 || Math.min(r,g,b) > 0.52) continue;
    if (r > g && r > b) color.setXYZ(i, v * .55, v * .22, v * 1.25);
    else if (g > b) color.setXYZ(i, v * .08, v * .78, v * 1.2);
    else color.setXYZ(i, v, v * .65, v * .13);
  }
  color.needsUpdate = true;
}
let drawPortrait;
export function setSkin(t, on) {
  renderer.setSize(196,196,false);
  for (let level = 1; level <= 6; level++)
    for (const path of level < 4 ? [""] : ["A","B"]) {
      const name = form(t, level, path);
      starlight(templates[name], on);
      drawPortrait({name,level});
    }
  resize();
}
export async function load(types, user) {
  await Promise.all(
    Object.entries(files).map(async ([path, url]) => {
      const { scene, animations } = await loader.loadAsync(url);
      if (path.endsWith("/GuardianWalk.glb"))
        return animateGuardian(scene, animations);
      scene.updateMatrixWorld(true);
      const parts = [];
      scene.traverse((m) => {
        if (!m.isMesh) return;
        const g = m.geometry.index
          ? m.geometry.toNonIndexed()
          : m.geometry.clone();
        g.applyMatrix4(m.matrixWorld);
        for (const a in g.attributes)
          if (!["position", "normal"].includes(a)) g.deleteAttribute(a);
        const colors = new Float32Array(g.attributes.position.count * 3);
        const c = m.material.color
          .clone()
          .add(m.material.emissive.clone().multiplyScalar(0.65));
        if (path.endsWith("Gate.glb") && c.b > c.r * 2 && c.b > c.g) {
          c.g *= 1.6;
          c.b *= 2;
        }
        // Preserve the luminous inlays under Spiderwood's dim moonlight.
        if (
          /\/(WidowGate|SilkPod|GhostCap|HexCap|Broodmother|Dusk Spider|Spiderling|WitchRoad)\.glb$/.test(
            path,
          ) &&
          m.material.emissiveIntensity &&
          m.material.emissive.getHex()
        )
          c.multiplyScalar(3.4);
        if (path.endsWith("SnareSilk.glb")) c.multiplyScalar(2.1);
        for (let j = 0; j < colors.length; j += 3) c.toArray(colors, j);
        g.setAttribute("color", new T.BufferAttribute(colors, 3));
        parts.push(g);
      });
      const name = path.split("/").pop().slice(0, -4);
      templates[name] = new T.Mesh(mergeGeometries(parts), material);
    }),
  );
  // Levels 1–5 are complete Blender models. Level 6 uses the original plant.
  const grown = [];
  for (const t of types) {
    for (const path of ["", "A", "B"]) {
      for (const level of path ? [4, 5, 6] : [2, 3]) {
        const name = form(t, level, path);
        if (path)
          templates[name] = paintedBase(
            templates[level === 6 ? t.name : form(t, level)],
            path,
          );
        grown.push({ name, level });
      }
    }
  }
  const studio = new T.Scene(),
    portrait = new T.OrthographicCamera(-1.68, 1.68, 1.68, -1.68, 0.1, 30);
  portrait.position.set(1.7, 3.8, 8);
  portrait.lookAt(0, 1.44, 0);
  const light = new T.DirectionalLight(0xfff0cc, 2.1);
  light.position.set(-4, 7, 5);
  studio.add(light, new T.HemisphereLight(0xffffff, 0xffdbbd, 1.95));
  renderer.setSize(196, 196, false);
  drawPortrait = (t) => {
    const o = templates[t.name].clone();
    // Fit tall crowns and wide wings using the actual portrait projection.
    if (t.level) {
      const fit = new T.Box3();
      const point = new T.Vector3();
      const inverse = portrait.quaternion.clone().invert();
      o.traverse((part) => {
        const positions = part.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i);
          point.applyQuaternion(inverse);
          fit.expandByPoint(point);
        }
      });
      const size = fit.getSize(new T.Vector3());
      const scale = Math.min(1, 3.2 / Math.max(size.x, size.y));
      o.scale.setScalar(scale);
      const center = fit.getCenter(point).applyQuaternion(portrait.quaternion);
      o.position.set(0, 1.44, 0).addScaledVector(center, -scale);
    }
    if (stock.hats.some(([name]) => name === t.name)) o.scale.setScalar(1.6);
    studio.add(o);
    renderer.render(studio, portrait);
    portraits[t.name] = renderer.domElement.toDataURL();
    studio.remove(o);
  };
  const stars = campaignStars(user);
  for (const t of [
    ...types.map((t) => ({ name: form(t, 1), level: 1 })),
    ...grown,
    ...stock.hats.map(([name]) => ({ name })),
  ]) {
    const type = t.level && types.find(a => t.name.startsWith(a.name + " L"));
    if (type && user.skins[type.id] && stars >= type.skinStars) starlight(templates[t.name], true);
    drawPortrait(t);
  }
  // Face the Blender heads straight on. Clip away the abdomen and rear legs.
  renderer.setSize(256, 256, false);
  for (const [name, y, width, far] of [
    ["Black Ant", 1.2, 1.92, 7.53],
    ["Beetle", 0.9, 2.2, 7.5],
    ["River Beetle", 0.98, 2.1, 7.52],
    ["Honey Wasp", 1.12, 2.12, 7.8],
    ["Spiderling", 0.9, 2.12, 7.53],
    ["Dusk Spider", 0.91, 2.1, 7.77],
    ["Broodmother", 1.24, 2.84, 8.2],
    ["Sugar Raider", 1.17, 2.4, 7.77],
    ["Ant Emperor", 1.42, 2.85, 8.1],
    ["Queen Wasp", 1.3, 2.42, 7.8],
    ["Crown Beetle", 1.24, 2.93, 8.1],
    ["Slug", 1.15, 2.38, 7.32],
  ]) {
    const half = width / 2;
    const face = new T.OrthographicCamera(-half, half, half, -half, 0.1, far);
    face.position.set(0, y, 8);
    const model = templates[name].clone();
    studio.add(model);
    renderer.render(studio, face);
    portraits[name + " head"] = renderer.domElement.toDataURL();
    // The catalog shows the entire creature, including the wings and cargo.
    if (name.endsWith("Wasp")) attachWings(model);
    const body = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
    body.position.set(5, 4, 6);
    body.lookAt(0, 0, 0);
    model.quaternion.copy(body.quaternion).invert();
    const bounds = new T.Box3().setFromObject(model, true);
    const size = bounds.getSize(new T.Vector3());
    model.quaternion.identity();
    const center = bounds
      .getCenter(new T.Vector3())
      .applyQuaternion(body.quaternion);
    body.position.add(center);
    body.zoom = 1.92 / Math.max(size.x, size.y);
    body.updateProjectionMatrix();
    renderer.render(studio, body);
    portraits[name] = renderer.domElement.toDataURL();
    studio.remove(model);
  }
  resize();
}
export const portraits = {};
function resize() {
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
// Cut away only scenery between the camera and the little guardian.
const landscape = material.clone();
const sight = { value: new T.Vector3() };
landscape.onBeforeCompile = (shader) => {
  shader.uniforms.guardian = sight;
  shader.vertexShader =
    "varying vec3 vWorld;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n vWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;",
    );
  shader.fragmentShader =
    "varying vec3 vWorld; uniform vec3 guardian;\n" +
    shader.fragmentShader.replace(
      "#include <clipping_planes_fragment>",
      `
 #include <clipping_planes_fragment>
 vec3 span=guardian-cameraPosition;
 float f=dot(vWorld-cameraPosition,span)/dot(span,span);
 if(f>0. && f<.97 && vWorld.y>.14){
  float radius=length(vWorld-cameraPosition-span*f);
  if(radius<1.6 && fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453) > smoothstep(.62,1.6,radius))discard;
 }
 `,
    );
};
// Foliage on the camera side of the player recedes as a whole plant.
const foliage = material.clone();
foliage.onBeforeCompile = (shader) => {
  shader.uniforms.guardian = sight;
  shader.vertexShader =
    "uniform vec3 guardian;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      `
 vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
 vec2 arm=cameraPosition.xz-guardian.xz;
 float along=clamp(dot(root.xz-guardian.xz,arm)/max(.001,dot(arm,arm)),0.,1.);
 float gap=length(root.xz-guardian.xz-arm*along);
 float size=length(instanceMatrix[1].xyz);
 float clearance=(1.1 + size*.64 + along*2.9);
 float hide=smoothstep(.03,.24,along)*(1.-smoothstep(clearance,clearance+1.6,gap));
 hide=max(hide,1.-smoothstep(3.2,5.6,distance(root.xz,cameraPosition.xz)));
 transformed*=1.-hide;
 #include <project_vertex>
 `,
    );
};
const plants = new Set([
  "Strawberry",
  "SweetThorn",
  "WildBlade",
  "SickleFern",
  "SilkPod",
  "GhostCap",
  "HexCap",
  "Reeds",
  "Heartshroom",
  "SunBanner",
  "Wheat",
  "Daisy",
  "Cosmos",
  "Aster",
  "Buttercup",
  "Fern",
  "Shrub",
  "Toadstool",
  "Grass",
  "Flower0",
  "Flower1",
  "Flower2",
]);
const area = new T.Group(),
  actors = new T.Group();
const sun = new T.DirectionalLight(0xffefd0, 2.15);
sun.position.set(-9, 18, 8);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -24,
  right: 24,
  top: 22,
  bottom: -22,
  near: 0.1,
  far: 65,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.035;
sun.shadow.bias = -0.0002;
const ambient = new T.HemisphereLight(0xfffaff, 0xffdfc0, 1.44);
world.add(area, actors, sun, ambient);
let seed = 17;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function place(name, x, z, size = 1, angle = 0, y = 0) {
  terrain.place(name, x, z, size, angle, y);
  const o = templates[name].clone();
  o.position.set(x, y, z);
  o.rotation.y = angle;
  o.scale.setScalar(size);
  o.castShadow = ![
    "Ground",
    "Paving",
    "Trail",
    "Grass",
    "Cloud",
    "WitchRoad",
    "Gingham",
    "BiscuitTrail",
    "JamSpill",
    "DuskFloor",
    "SnareSilk",
    "AmberRoad",
    "HoneyPool",
    "CreekPaths",
    "CreekWater",
  ].includes(name);
  o.receiveShadow = true;
  o.name = name;
  area.add(o);
  return o;
}
let catalogStall;
function batch() {
  catalogStall = null;
  const groups = {};
  for (const m of area.children) {
    const key =
      m.geometry.uuid +
      ":" +
      Math.floor(m.position.x / 12) +
      ":" +
      Math.floor(m.position.z / 12);
    (groups[key] ??= []).push(m);
  }
  area.clear();
  for (const list of Object.values(groups)) {
    const sample = list[0],
      mesh = new T.InstancedMesh(
        sample.geometry,
        sample.name === "Gate"
          ? gateMaterial
          : sample.name === "StarGate"
            ? stepMaterial
            : sample.name === "CreekWater"
              ? lakeMaterial
              : plants.has(sample.name) || sample.name === "Tree"
                ? foliage
                : landscape,
        list.length,
      );
    list.forEach((m, i) => {
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    });
    mesh.castShadow = sample.castShadow;
    if (sample.name === "BugLibrary") catalogStall = mesh;
    mesh.receiveShadow = true;
    area.add(mesh);
  }
  renderer.shadowMap.needsUpdate = true;
}
const sceneClock = { value: 0 };
const gateMaterial = enchantGate(landscape, sceneClock);
const lakeMaterial = material.clone();
lakeMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.seconds = sceneClock;
  shader.vertexShader =
    "varying vec3 surface;\n" +
    shader.vertexShader.replace(
      "#include <project_vertex>",
      "#include <project_vertex>\n surface=transformed;",
    );
  shader.fragmentShader =
    "varying vec3 surface; uniform float seconds;\n" +
    shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
 #include <color_fragment>
 float x=surface.x,z=surface.z;
 float swell=sin(z*1.1-seconds*1.5+sin(x*1.8))*.5+sin(z*3.1-seconds*2.+cos(.7*x))*.23;
 float glint=smoothstep(.57,.71,swell)*(.55+.45*sin(.6*x+seconds));
 diffuseColor.rgb+=vec3(.04,.31,.32)*glint+vec3(.015,.05,.06)*swell;
 `,
    );
};
const ring = new T.Mesh(
  new T.RingGeometry(0.984, 1, 96),
  new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.88,
  }),
);
ring.rotation.x = -Math.PI / 2;
world.add(ring);
const mark = ring.clone();
mark.material = ring.material.clone();
world.add(mark);
const glowCanvas = document.createElement("canvas");
glowCanvas.width = glowCanvas.height = 64;
const brush = glowCanvas.getContext("2d");
const haloBrush = brush.createRadialGradient(32, 32, 1, 32, 32, 32);
haloBrush.addColorStop(0, "#fff");
haloBrush.addColorStop(0.24, "#ffffffe6");
haloBrush.addColorStop(1, "#ffffff00");
brush.fillStyle = haloBrush;
brush.fillRect(0, 0, 64, 64);
const motes = new T.CanvasTexture(glowCanvas);
const blob = new T.Mesh(
  new T.CircleGeometry(1, 24),
  new T.MeshBasicMaterial({
    color: 0x432411,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  }),
);
blob.rotation.x = -Math.PI / 2;
let hero,
  ghost,
  objects = new Map(),
  effects = [];
let collectibles = [],
  profile,
  history = [];
const sparkle = new T.PointsMaterial({
  map: motes,
  size: 0.33,
  transparent: true,
  opacity: 0.91,
  depthWrite: false,
});
const dustTrail = new T.Points(new T.BufferGeometry(), sparkle);
const positions = new T.Float32BufferAttribute(new Float32Array(24 * 3), 3);
dustTrail.geometry.setAttribute("position", positions);
dustTrail.frustumCulled = false;
export function outfit() {
  for (const [name] of stock.hats)
    walker.getObjectByName("Hat" + name).visible = name === profile.hats;
  history = [];
  dustTrail.visible = profile.trails !== "none";
  if (dustTrail.visible) sparkle.color.set(profile.trails);
}
function updateStyle(p, time, walking) {
  for (const [i, o] of collectibles.entries()) {
    o.visible = !profile.daily.buttons.includes(i);
    o.rotation.y = 0.62 * Math.sin(time * 2.7 + i);
    o.position.y =
      (buttons[i].high ? 4.7 : 1.04) + 0.14 * Math.sin(time * 3 + i);
  }
  if (!dustTrail.visible) return;
  if (walking) history.unshift({ x: p.x, z: p.z, y: p.y, t: time });
  history = history.filter((a) => time - a.t < 0.85).slice(0, 24);
  history.forEach((v, i) =>
    positions.setXYZ(
      i,
      v.x + 0.205 * Math.sin(i * 1.6),
      v.y + 0.16 + (time - v.t) * 0.88,
      v.z + 0.138 * Math.sin(i * 3.5),
    ),
  );
  positions.needsUpdate = true;
  dustTrail.geometry.setDrawRange(0, history.length);
}
// Ground decals share the same radius and centre as the walk-in triggers.
const sigils = {
  catalog: [
    "#74eaff",
    "M-60-43Q-28-55 0-35Q28-55 60-43V42Q28 30 0 49Q-28 30-60 42Z M0-35V49",
  ],
  shop: [
    "#ffb326",
    "M-45 -25H45L52 46Q0 62 -52 46Z M-21 -12V-33A21 21 0 0 1 21 -33V-12",
  ],
  quests: ["#afff45", "M-44 -52H44V52H-44Z M-24 0L-6 19 26 -20"],
  hats: [
    "#ff7ac4",
    "M-72 23Q0 67 72 23Q0 -7 -72 23Z M-43 12Q-38 -52 0 -53Q38 -52 43 12",
  ],
  trails: [
    "#ba91ff",
    "M-10 -58Q-4 -9 45 0Q-4 8 -10 58Q-17 8 -66 0Q-17 -9 -10 -58Z M44 -56V-24M28 -40H60",
  ],
};
function makeCircle({ id, x, z, radius }) {
  const [color, glyph] = sigils[id];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const c = canvas.getContext("2d");
  c.translate(256, 256);
  c.shadowColor = color;
  c.shadowBlur = 20;
  c.lineJoin = c.lineCap = "round";
  c.beginPath();
  c.arc(0, 0, 208, 0, Math.PI * 2);
  c.fillStyle = "#062326ac";
  c.fill();
  c.lineWidth = 22;
  c.strokeStyle = color;
  c.stroke();
  c.lineWidth = 6;
  c.strokeStyle = "#ffffed";
  c.stroke();
  c.fillStyle = "#ffffed";
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.beginPath();
    c.arc(0, 0, 173, 0.1, Math.PI / 4 - 0.1);
    c.stroke();
    c.fill(new Path2D("M0 -194L10 -173 0 -152 -10 -173Z"));
  }
  c.scale(1.7, 1.9);
  c.lineWidth = 11;
  c.stroke(new Path2D(glyph));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const size = (radius * 512) / 208;
  const mesh = new T.Mesh(
    new T.PlaneGeometry(size, size),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.092, z);
  return mesh;
}
const villageCircles = circles.filter((c) => c !== portalStone).map(makeCircle);
// The front plank follows the awning (or the quest board's roof beam).
function stallSign(site) {
  const board = site.id === "quests";
  const tall = site.id === "hats" || site.id === "trails";
  const depth = board ? 0.77 : tall ? 3.39 : 3.53;
  const height = board ? 2.93 : tall ? 2.69 : 2.55;
  const width = board ? 2.96 : 3.55;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#573321";
  ctx.fillRect(0, 0, 768, 192);
  ctx.fillStyle = "#d39247";
  ctx.fillRect(9, 9, 750, 174);
  ctx.fillStyle = "#193b32";
  ctx.fillRect(17, 17, 734, 158);
  ctx.fillStyle = "#ffda85";
  for (const x of [46, 722]) {
    ctx.beginPath();
    ctx.arc(x, 96, 10, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = "#fff8d5";
  ctx.font = "800 128px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(site.sign, 384, 96, 610);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const wood = new T.MeshStandardMaterial({ color: 0x76432a });
  const front = new T.MeshBasicMaterial({ map, fog: false });
  const sign = new T.Mesh(
    new T.BoxGeometry(width, 0.84, 0.21),
    [wood, wood, wood, wood, front, wood],
  );
  const pos = inFront(site, depth * site.scale - site.offset);
  sign.position.set(pos.x, height * site.scale, pos.z);
  sign.scale.setScalar(site.scale);
  sign.rotation.y = site.angle;
  sign.userData.site = site.id;
  return sign;
}
const stallSigns = sites.filter((site) => site.sign).map(stallSign);
const stepPulse = { value: 1 };
const stepMaterial = material.clone();
// The uncut faces mask the crystal below. Blur that mask once for light
// spilling along the actual carved edges, without a screen-wide bloom pass.
function stepIllumination({ attributes: { position, color } }) {
  const mask = document.createElement("canvas");
  mask.width = mask.height = 512;
  const ctx = mask.getContext("2d");
  ctx.translate(256, 256);
  ctx.scale(120, 120);
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(0, 0, 1.84, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = 0.006;
  for (let i = 0; i < position.count; i += 3) {
    if (color.getZ(i) > 1 || position.getY(i) < 0.25) continue;
    ctx.beginPath();
    for (let k = i; k < i + 3; k++)
      ctx.lineTo(position.getX(k), position.getZ(k));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  const blur = mask.cloneNode();
  const output = blur.getContext("2d");
  output.filter = "blur(10px)";
  output.drawImage(mask, 0, 0);
  const texture = new T.CanvasTexture(blur);
  texture.flipY = false;
  return texture;
}
stepMaterial.onBeforeCompile = (shader) => {
  shader.uniforms.stepPulse = stepPulse;
  shader.uniforms.spill = {
    value: (stepMaterial.userData.spill ??= stepIllumination(
      templates.StarGate.geometry,
    )),
  };
  shader.vertexShader =
    "varying vec3 stonePos;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n stonePos = position;",
    );
  shader.fragmentShader =
    "varying vec3 stonePos; uniform sampler2D spill; uniform float stepPulse;\n" +
    shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
     if (vColor.b > 1.0) {
       diffuseColor.rgb *= 0.06;
       totalEmissiveRadiance += vec3(.19,.92,1.35) * stepPulse;
     } else if (stonePos.y < .28) {
       float edge = smoothstep(1.45,2.0,length(stonePos.xz));
       float halo = texture2D(spill, stonePos.xz * (120.0/512.0) + .5).a;
       totalEmissiveRadiance += vec3(.002,.25,.93) * (.8 * halo + .29 * edge) * stepPulse;
     }`,
    );
};
// Soft light and rising sparks follow the full perimeter of the stone.
function makeStepLight() {
  const group = new T.Group();
  group.position.set(portalStone.x, 0, portalStone.z);
  group.rotation.y = portalStone.angle;
  group.scale.setScalar(portalStone.scale);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#8cffff");
  glow.addColorStop(0.24, "#18beffb0");
  glow.addColorStop(0.6, "#006aff35");
  glow.addColorStop(1, "#006aff00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const light = new T.SpriteMaterial({
    map,
    blending: T.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const radius = 2.08;
  const pools = 32;
  for (let i = 0; i < pools; i++) {
    const a = (i * Math.PI * 2) / pools;
    const pool = new T.Sprite(light);
    pool.position.set(radius * Math.cos(a), 0.135, radius * Math.sin(a));
    pool.scale.set(1.34, 0.78, 1);
    group.add(pool);
  }
  const count = 36;
  const geometry = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const colors = new T.BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("color", colors);
  const sparks = new T.Points(
    geometry,
    new T.PointsMaterial({
      size: 0.19,
      map,
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sparks.frustumCulled = false;
  group.add(sparks);
  group.updateLight = (time) => {
    stepPulse.value = 1 + 0.14 * Math.sin(time * 2.7);
    light.opacity = 0.16 * stepPulse.value;
    for (let i = 0; i < count; i++) {
      const t = (time * (0.48 + 0.16 * Math.sin(i * 41)) + i * 0.618) % 1;
      const a = (i * Math.PI * 2) / count + 0.07 * Math.sin(t * 5 + i);
      const y = 0.18 + t * (1.05 + 0.42 * Math.cos(i * 23));
      const power = 0.6 * Math.sin(t * Math.PI) ** 2;
      positions.setXYZ(i, radius * Math.cos(a), y, radius * Math.sin(a));
      colors.setXYZ(i, power, 2 * power, 3 * power);
    }
    positions.needsUpdate = colors.needsUpdate = true;
  };
  return group;
}
const stepLight = makeStepLight();
// One soft light pass for the luminous fungi and the eyes in the nest.
// Batch the halos so the forest doesn't need hundreds of point lights.
const lantern = new T.PointLight(0xffc48a, 6, 6);
function forestGlow() {
  const centers = [],
    hues = [],
    sizes = [];
  function add(x, y, z, color, size) {
    centers.push(x, y, z);
    hues.push(...color);
    sizes.push(size);
  }
  for (const mesh of area.children) {
    const { x, y, z } = mesh.position,
      s = mesh.scale.x;
    if (mesh.name === "GhostCap" || mesh.name === "HexCap") {
      add(
        x,
        y + 1.79 * s,
        z,
        mesh.name === "HexCap" ? [0.78, 0.06, 0.65] : [0.02, 0.68, 0.94],
        4.7 * s,
      );
    }
    if (mesh.name === "WidowGate") {
      for (const sign of [-1, 1]) {
        for (const [u, h, r] of [
          [1.13, 9.2, 0.83],
          [3.02, 9.65, 0.53],
          [3.86, 10.45, 0.36],
          [1.99, 10.95, 0.32],
        ])
          add(
            x + sign * u * s,
            y + h * s,
            z + (3.48 - 0.053 * u * u) * s,
            [1, 0.03, 0.24],
            r * 7.8,
          );
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(centers, 3));
  g.setAttribute("hue", new T.Float32BufferAttribute(hues, 3));
  g.setAttribute("diameter", new T.Float32BufferAttribute(sizes, 1));
  return new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        screenHeight: { value: renderer.domElement.height },
        seconds: sceneClock,
      },
      vertexShader: `
      attribute vec3 hue;
      attribute float diameter;
      uniform float screenHeight,seconds;
      varying vec3 tint;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(diameter*screenHeight*.5*projectionMatrix[1][1]/max(.1,-v.z),1.,200.);
        tint=hue*(.86+.14*sin(seconds*1.6+position.x))*
          smoothstep(3.,7.,-v.z)*(1.-smoothstep(32.,62.,-v.z));
      }`,
      fragmentShader: `
      varying vec3 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(tint,pow(max(0.,1.-r),3.)*.86);
      }`,
    }),
  );
}
let glows;
export function setup(battle, user, map) {
  terrain = new Terrain(battle);
  terrain.picnic = map?.id === "picnic";
  const night = map?.id === "spiderwood";
  terrain.isNight = night;
  ambient.color.set(terrain.picnic ? 0xf3cbff : night ? 0xb7baff : 0xfffaff);
  ambient.groundColor.set(
    terrain.picnic ? 0xb66083 : night ? 0x9a528f : 0xffdfc0,
  );
  ambient.intensity = night ? 1.17 : 1.44;
  sun.color.set(terrain.picnic ? 0xffb284 : night ? 0xa2d7ff : 0xffefd0);
  sun.intensity = night ? 1.65 : 2.15;
  const hive = map?.id === "honey";
  const lake = map?.id === "creek";
  if (battle) terrain.bounds = map.bounds;
  terrain.isCreek = lake;
  terrain.isHive = hive;
  cameraLift = 0;
  profile = user;
  collectibles = [];
  const width = lake || hive || night || terrain.picnic || !battle ? 68 : 47;
  sun.position.set(...(battle ? [-20, 52, 18] : [-8, 46, 16]));
  Object.assign(sun.shadow.camera, {
    left: -width,
    right: width,
    top: width,
    bottom: -width,
    far: 115,
  });
  sun.shadow.intensity = battle ? 0.7 : 0.64;
  world.background.set(
    terrain.picnic
      ? 0xd7807b
      : night
        ? 0x161330
        : hive
          ? 0xffc885
          : lake
            ? 0x9fe0d8
            : battle
              ? 0x83dffb
              : sky,
  );
  sun.shadow.camera.updateProjectionMatrix();

  for (const m of area.children) m.dispose();
  flightMeshes.clear();
  if (ghost) ghost.material.dispose();
  area.clear();
  actors.clear();
  moths.length = currents.length = 0;
  sails = null;
  objects.clear();
  effects = [];
  seed = 72;
  ghost = null;
  place(
    night ? "DuskFloor" : lake ? "Wetland" : "Ground",
    0,
    0,
    1,
    0,
    terrain.picnic ? -0.035 : 0,
  );
  for (
    let i = 0;
    i < (battle && !lake && !night && !terrain.picnic ? 24 : 0);
    i++
  ) {
    const a = i * 2.4;
    place(
      "Cloud",
      Math.cos(a) * 42,
      Math.sin(a) * 42,
      1 + rand(),
      0,
      10 + rand() * 9,
    );
  }
  if (!battle) {
    village(place, rand);
    const stars = campaignStars(user);
    for (const side of [-1,1]) {
      if (stars >= 33) for (let j = 0; j < 8; j++)
        place("Flower" + j % 3, side * (4.4 + .25 * Math.sin(j)), 3 + j * .62, 1.18, j);
      if (stars >= 36) place("SunBanner", side * 6.6, -6.8, 1.32, -side * .28);
      if (stars >= 39) place("Lamppost", side * 4.7, -7, 1.3, side * 1.57);
      if (stars >= 42) for (let j = 0; j < 3; j++)
        place("Wind Lily", side * (6 + j * 1.3), 10 + Math.sin(j), .56, -side * .4);
      if (stars >= 43) place("Mirror Orchid", side * 3.9, -5.3, .85, -side * .4);
      if (stars >= 44) for (let j = 1; j <= 4; j++)
        place("Sun Star", side * j * .84, -10.6, 1.15, 0, 7.3 - .15*j*j);
    }
    if (stars >= 45) place("Champion Crown", 0, -10.6, 1.1, 0, 7);
    actors.add(...villageCircles, ...stallSigns, stepLight);
    for (const [x, z] of [
      [-5.8, 5],
      [5.3, 6.9],
      [-6, -2],
      [17, -3],
      [-19, -6],
      [2, -5],
      [12, 3],
      [-14, 7],
    ]) {
      const o = templates.StarMoth.clone();
      actors.add(o);
      moths.push({ x, z, o });
    }
    collectibles = buttons.map((a) => {
      const obj = templates.Button.clone();
      obj.position.set(a.x, 1, a.z);
      actors.add(obj);
      return obj;
    });
  } else if (terrain.picnic) {
    picnic(place);
  } else if (night) {
    spiderwood(place);
    glows ??= forestGlow();
    actors.add(glows, lantern);
  } else if (hive) {
    honey(place);
  } else if (map.id === "creek") {
    creek(place);
    for (let i = 0; i < 14; i++) {
      const o = templates.Damsel.clone();
      actors.add(o);
      moths.push({ x: -16 + rand() * 25, z: -25 + rand() * 51, o });
    }
    for (let i = 0; i < 154; i++) {
      const fall = i < 42;
      const o = templates[fall ? "FallFoam" : "StreamGlint"].clone();
      o.scale.setScalar(fall ? 1 + rand() : 0.34 + rand() * 0.64);
      actors.add(o);
      currents.push({
        fall,
        o,
        x: rand() * 7.8 - 3.9,
        phase: rand(),
        speed: 0.8 + rand() * 0.55,
      });
    }
  } else {
    meadow(place);
    sails = templates.MillSails.clone();
    sails.position.set(-21, 3.17 + 5.55 * 0.93, -34 + 2.62 * 0.93);
    sails.scale.setScalar(0.93);
    actors.add(sails);
    for (const [x, z] of [
      [-29, -9],
      [-21, -12],
      [-26, -17],
      [-12, -5],
      [6, -8],
      [27, 10],
      [2, 17],
      [12, 6],
      [-24, 9],
      [-31, 3],
      [-11, 14],
      [-3, -7],
      [6, 2],
      [9, -8],
      [-1, 7],
      [13, 3],
      [-13, 7],
    ]) {
      const o = templates.StarMoth.clone();
      actors.add(o);
      moths.push({ x, z, o });
    }
  }
  batch();
  hero = new T.Group();
  hero.add(walker);
  hero.rotation.y = Math.PI;
  stride.setEffectiveWeight(0);
  mixer.update(0);
  actors.add(hero, dustTrail);
  outfit();
  const shadow = blob.clone();
  shadow.scale.setScalar(0.54);
  actors.add(shadow);
  hero.userData.shadow = shadow;
}
let cameraLift = 0;
export function cameraAt(p, yaw, battle, zoom, pitch = 0, dt = 0.016) {
  const fov = Math.min(98, Math.max(battle ? 51 : 58, 47 / camera.aspect));
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  const lake = terrain.isCreek;
  world.fog.density = terrain.picnic
    ? 0.018
    : terrain.isNight
      ? 0.021
      : terrain.isHive
        ? 0.013
        : lake
          ? 0.017
          : battle
            ? 0.014
            : 0.013;
  world.fog.color.set(
    terrain.picnic
      ? 0x96516c
      : terrain.isNight
        ? 0x32265a
        : terrain.isHive
          ? 0xffc096
          : lake
            ? 0x8cccc4
            : battle
              ? 0xbfeae2
              : 0x78b6bc,
  );
  const d = (battle ? 12.3 : 10.1) * zoom;
  const angle = T.MathUtils.clamp(
    (terrain.picnic ? 0.045 : battle ? 0.172 : 0.185) + pitch,
    -1.23,
    1.42,
  );
  const offset = battle ? 2.3 : 1.79;
  const lift = (p.y || 0) * (p.grounded ? 1 : 0.66);
  cameraLift += (lift - cameraLift) * (1 - Math.exp(-dt * 12));
  const target = offset + Math.max(cameraLift, (p.y || 0) - 1.2);
  const y = Math.max(0.31, target + Math.sin(angle) * d);
  const dirX = Math.sin(yaw),
    dirZ = Math.cos(yaw);
  const horizontal = Math.cos(Math.max(0.02, angle)) * d;
  camera.position.set(p.x + dirX * horizontal, y, p.z + dirZ * horizontal);
  camera.lookAt(p.x, target, p.z);
  // Keep the eye above the soil while tilting past the horizon.
  if (target + Math.sin(angle) * d < 0.31)
    camera.rotateX(-angle - Math.atan2(target - y, horizontal));
  camera.updateMatrixWorld();
}
const ray = new T.Raycaster(),
  plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
export function stallAt(x, y) {
  if (!catalogStall) return;
  ray.setFromCamera(
    { x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 },
    camera,
  );
  const hit = ray.intersectObjects([...stallSigns, catalogStall], false)[0];
  if (hit && hit.distance < 36)
    return hit.object === catalogStall ? "catalog" : hit.object.userData.site;
}
export function ground(x, y) {
  ray.setFromCamera(
    { x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 },
    camera,
  );
  return (
    ray.ray.intersectPlane(plane, new T.Vector3()) || new T.Vector3(100, 0, 100)
  );
}
export function project(p, h) {
  const v = new T.Vector3(p.x, h, p.z).project(camera);
  return {
    x: ((1 + v.x) * innerWidth) / 2,
    y: ((1 - v.y) * innerHeight) / 2,
    visible: v.z < 1 && v.z > 0,
  };
}
const colors = [
  0xc9ff31, 0xff6623, 0x68faff, 0x51d557, 0xffbd00, 0xd951ff, 0xffb378,
  0x95edff, 0x33ffff, 0xffdd38, 0xff9239, 0xc1acff, 0xfffc8e,
  0, 0, 0, 0, 0xff7822, 0, 0xd890ff,
];
const pulses = colors.map(
  (color) =>
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: T.DoubleSide,
    }),
);
const halo = new T.RingGeometry(0.9, 1, 32);

const missiles = [
  "Pea",
  "Spore Bomb",
  "Frost Flake",
  "Rose Thorn",
  "Honey Bee",
  "Venom Bud",
  "Cinder",
  "Thunder Rune",
  "Vine Knot",
  null,
  null,
  "Moon Shard",
  "Sun Star",
  null, null, null, null, "Spore Comet", null, "Eclipse Seed",
];
const flightMeshes = new Map();
const struck = material.clone(),
  wounded = material.clone(),
  frozen = material.clone(),
  poisoned = material.clone();
struck.emissive.setHex(0xff5931);
wounded.color.setHex(0xd48599);
frozen.emissive.setHex(0x14568a);
poisoned.emissive.setHex(0x336615);
const petals = colors.map((color) => new T.MeshBasicMaterial({ color }));
const height = (b) =>
  b.small ? 0.29 : [0.5, 0.65, 1.56, 0.65][b.k] + (b.lift || 0);
export function impact(shot) {
  if (effects.length > 130) return;
  const { to: b, i, radius, gold } = shot;
  const color = gold ? 4 : i;
  if (radius || i === 8) {
    const o = new T.Mesh(halo, pulses[color]);
    o.position.set(b.x, 0.15, b.z);
    o.rotation.x = -Math.PI / 2;
    actors.add(o);
    effects.push({ o, age: 0, max: radius || 0.8 });
  }
  const count = radius ? 9 : 5;
  for (let j = 0; j < count; j++) {
    const o = templates["Impact Petal"].clone();
    o.material = petals[j === 0 ? 12 : color];
    const angle = (j * Math.PI * 2) / count + b.s;
    o.position.set(b.x, height(b), b.z);
    o.rotation.set(angle, angle, 0);
    actors.add(o);
    effects.push({
      o,
      age: 0,
      dx: Math.cos(angle) * 2.7,
      dz: Math.sin(angle) * 2.7,
      dy: 1.9 + (j % 3),
    });
  }
}
function drawShots(r, dt) {
  for (const [shot, o] of flightMeshes) {
    if (shot.age >= shot.duration) {
      actors.remove(o);
      flightMeshes.delete(shot);
    }
  }
  for (const shot of r?.flights || []) {
    if (shot.age < 0) continue;
    const { i, to, x, y, z, lane } = shot;
    let o = flightMeshes.get(shot);
    if (!o) {
      o = templates[shot.gold ? "Golden Pea" : missiles[i]].clone();
      flightMeshes.set(shot, o);
      actors.add(o);
    }
    const t = shot.age / shot.duration,
      arc = 4 * t * (1 - t),
      dx = to.x - x,
      dz = to.z - z,
      len = Math.hypot(dx, dz) || 1;
    const sway =
      lane * (1 - t) * 0.78 + (i === 4 ? 0.42 * Math.sin(t * 7) * arc : 0);
    const lift = i === 17 ? 4.2 : i === 1 ? 2.7 : i === 4 ? 1.08 : i === 3 ? 0.06 : 0.38;
    o.position.set(
      x + t * dx + (sway * dz) / len,
      y + (height(to) - y) * t + lift * arc,
      z + t * dz - (sway * dx) / len,
    );
    o.rotation.set(0, Math.atan2(dx, dz), 0);
    if (i === 3) o.rotateX(Math.atan2(y - height(to), len));
    else if (i === 1 || i === 6) o.rotateX(t * 6);
    else if (i === 4) o.rotateZ(0.32 * Math.sin(t * 19));
    else if (i === 0) o.rotateX(t * 4);
    else {
      o.quaternion.copy(camera.quaternion);
      o.rotateZ(t * 5);
    }
  }
  effects = effects.filter((e) => {
    e.age += dt;
    const t = e.age / 0.29;
    if (t >= 1) {
      actors.remove(e.o);
      return false;
    }
    if (e.max) e.o.scale.setScalar(t * e.max);
    else {
      e.o.position.x += e.dx * dt;
      e.o.position.z += e.dz * dt;
      e.o.position.y += (e.dy - 18 * e.age) * dt;
      e.o.rotation.z += dt * 13;
      e.o.scale.setScalar(1.3 * (1 - t * t));
    }
    return true;
  });
}
export function draw(p, r, time, dt, preview, focus, walking) {
  if (terrain.isNight) {
    glows.material.uniforms.screenHeight.value = renderer.domElement.height;
    lantern.position.set(p.x, p.y + 2.35, p.z + 1.15);
  }
  if (!r) stepLight.updateLight(time);
  if (!r)
    villageCircles.forEach((mesh, i) => {
      mesh.material.opacity = 0.91 + 0.09 * Math.sin(time * 2.5 + i);
    });
  const anchor = p;
  sight.value.set(anchor.x, (anchor.y || 0) + 0.91, anchor.z);
  if (sails) sails.rotation.z = 0.45 + time * 0.32;
  moths.forEach(({ x, z, o }, i) => {
    const t = time * 0.87 + i * 1.93;
    o.position.set(
      x + 1.11 * Math.sin(t),
      1.53 + 0.46 * Math.cos(t * 2.1) + 0.08 * Math.sin(10 * t),
      z + 0.68 * Math.sin(2 * t),
    );
    o.rotation.set(0.38 * Math.sin(t * 2.3), t, 0.53 * Math.sin(3 * t));
    o.scale.set(0.55 + 0.27 * Math.sin(time * 16 + i), 0.64, 0.63);
  });
  for (const { fall, o, x, phase, speed } of currents) {
    if (fall) {
      const t = (phase + time * speed * 0.89) % 1;
      o.position.set(
        -4 + 2 * x,
        25 - 23.8 * t * t,
        -47 + 5.3 + 3.5 * t * t + 0.57 * Math.sin(t * 5),
      );
      o.rotation.x = -0.14;
    } else {
      const z = ((phase + time * 0.042 * speed) % 1) * 82 - 36;
      o.position.set(riverX(z) + x * 0.226 * lakeWidth(z), 0.066, z);
      o.rotation.y = 0.2 * Math.cos(z * 0.125);
      o.visible = Math.abs(Math.abs(z) - 13) > 2.75;
    }
  }
  sceneClock.value = time;
  updateStyle(p, time, walking);
  const squash =
    p.landing > 0 ? Math.sin((p.landing / 0.13) * Math.PI) * 0.136 : 0;
  hero.scale.set(
    1 + squash * 0.6,
    1 - squash + (p.vy > 3 ? 0.055 : 0),
    1 + squash * 0.6,
  );
  walking = walking && p.grounded;
  const speed = walking ? p.speed : 0;
  stride.setEffectiveWeight(
    T.MathUtils.damp(stride.weight, Math.min(1, speed / 2), 22, dt),
  );
  stride.timeScale = T.MathUtils.damp(
    stride.timeScale,
    T.MathUtils.clamp(speed / 4.7, 0.65, 1.48),
    14,
    dt,
  );
  mixer.update(dt);
  const level = !r
    ? portalStone.height *
      (1 -
        T.MathUtils.smoothstep(dist(p, portalStone), portalStone.radius, portalStone.edge))
    : r.map.id !== "creek"
      ? 0
      : onBridge(p.x, p.z)
        ? 0.11
        : inLake(p.x, p.z) && Math.abs(p.z) > 1.3
          ? -0.41
          : 0;
  hero.position.set(
    p.x,
    p.y +
      level * Math.max(0, 1 - p.y * 2) +
      (p.grounded ? 0.016 * Math.sin(time * 3) * (1 - stride.weight) : 0),
    p.z,
  );
  hero.userData.shadow.position.set(
    p.x,
    p.shadowY + 0.066 + Math.max(0, level),
    p.z,
  );
  hero.userData.shadow.scale.setScalar(0.54 / (1 + 0.17 * (p.y - p.shadowY)));
  // Blend the shortest yaw arc without adding inertia to input or collision.
  const delta = p.angle - hero.rotation.y;
  const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
  hero.rotation.y = turnTowards(hero.rotation.y, p.angle, dt);
  hero.rotation.z = T.MathUtils.damp(
    hero.rotation.z,
    walking ? -0.09 * Math.sin(angle) : 0,
    14,
    dt,
  );
  const live = new Set(r ? [...r.towers, ...r.bugs] : []);
  for (const [a, o] of objects)
    if (!live.has(a)) {
      actors.remove(o, o.userData.shadow);
      objects.delete(a);
    }
  for (const a of live) {
    let o = objects.get(a);
    if (!o) {
      o =
        templates[
          a.type
            ? form(a.type, a.level, a.path)
            : a.small
              ? "Spiderling"
              : r.map.enemies[a.k]
        ].clone();
      if (a.flying) attachWings(o);
      const s = blob.clone();
      actors.add(o, s);
      objects.set(a, o);
      o.userData.shadow = s;
      s.position.set(a.x, 0.051, a.z);
    }
    if (a.type && o.userData.stage !== a.level) {
      const stage = templates[form(a.type, a.level, a.path)];
      o.geometry = stage.geometry;
      if (o.userData.stage) o.userData.grewAt = time;
      o.userData.stage = a.level;
    }
    const scale = a.type
      ? 0.855
      : a.small
        ? 0.32
        : a.brood
          ? a.k === 2
            ? 1.64
            : 0.59
          : [0.49, 0.62, 1.42, 0.7][a.k];
    o.position.set(
      a.x,
      a.type
        ? 0
        : a.flying
          ? a.lift + 0.13 * Math.sin(time * 4 + a.s)
          : Math.abs(Math.sin(time * 8 + a.s)) * 0.085 +
            (r.map.id === "creek" && onBridge(a.x, a.z) ? 0.11 : 0),
      a.z,
    );
    o.rotation.y = a.type
      ? a.last
        ? Math.atan2(a.last.x - a.x, a.last.z - a.z)
        : 0
      : a.angle;
    const growth = Math.max(0, 1 - (time - (o.userData.grewAt ?? -1)) / 0.38);
    o.scale.setScalar(scale * (1 + 0.14 * Math.sin(Math.PI * growth)));
    o.scale.y *=
      1 + 0.025 * Math.sin(3 * time + a.x) + (a.flash > 0 ? 0.108 : 0);
    if (!a.type) {
      if (a.flying)
        for (const wing of o.children)
          wing.rotation.z =
            wing.scale.x * (0.24 + 0.59 * Math.sin(time * 34 + a.s));
      const recoil = Math.max(0, a.flash || 0) / 0.18;
      o.material =
        recoil > 0.46
          ? struck
          : a.burn > 0
            ? struck
            : a.slow > 0
              ? frozen
              : a.poison > 0
                ? poisoned
                : a.hp < a.max * 0.35
                  ? wounded
                  : material;
      o.rotation.order = "YXZ";
      o.rotation.x = -0.31 * recoil;
      o.rotation.z = 0.14 * recoil * Math.sin(a.s * 3);
      if (a.brood || a.small) o.rotation.z += 0.074 * Math.sin(a.s * 6);
      o.scale.y *= 1 - 0.31 * recoil;
      o.scale.x *= 1 + 0.17 * recoil;
      o.position.y += 0.17 * Math.sin(Math.PI * recoil);
    }
    o.userData.shadow.position.set(a.x, 0.049, a.z);
    o.userData.shadow.scale.setScalar(scale * 1.1);
  }
  ring.visible = !!(preview || focus);
  mark.visible = !!preview;
  if (ghost) ghost.visible = false;
  if (preview) {
    if (ghost?.name !== preview.type.name) {
      if (ghost) {
        actors.remove(ghost);
        ghost.material.dispose();
      }
      ghost = templates[form(preview.type, 1)].clone();
      ghost.name = preview.type.name;
      ghost.material = material.clone();
      ghost.material.transparent = true;
      ghost.material.opacity = 0.66;
      actors.add(ghost);
    }
    ghost.visible = true;
    ghost.scale.setScalar(0.855);
    ghost.position.set(preview.x, 0.04, preview.z);
    ghost.material.color.set(preview.ok ? 0xffffff : 0xff2222);
    mark.position.copy(ghost.position);
    mark.position.y = 0.095;
    mark.scale.setScalar(0.96);
    mark.material.color.set(preview.ok ? 0xffffff : 0xff3333);
  }
  if (ring.visible) {
    const a = preview || focus;
    ring.position.set(a.x, 0.105, a.z);
    ring.scale.setScalar(effectiveRange(r, preview ? { ...a, level: 1 } : a));
  }
  drawShots(r, dt);
  renderer.render(world, camera);
}
