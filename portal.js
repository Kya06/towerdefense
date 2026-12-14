// Shade the existing Blender arch in local coordinates so its curved cap
// and flat lower panels share a continuous moving surface.
export function enchantGate(landscape, clock) {
  const gate = landscape.clone();
  gate.onBeforeCompile = (shader) => {
    landscape.onBeforeCompile(shader);
    shader.uniforms.gateTime = clock;
    shader.vertexShader = "varying vec3 gatePos;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n gatePos = position;",
    );
    shader.fragmentShader = portalShader + shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `// Only the blue portal panes and the keystone gem emit light.
       if (vColor.b > 2.0 * vColor.r && vColor.b > vColor.g) {
         outgoingLight = gatePos.y > 4.56
           ? vec3(.38, 1.15, 1.4) * (.9 + .2 * sin(gateTime * 1.6))
           : portalLight(gatePos.xy);
       }
       #include <opaque_fragment>`,
    );
  };
  return gate;
}

const portalShader = `
varying vec3 gatePos;
uniform float gateTime;

mat2 spin(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}

// Each little star drifts and brightens on its own cycle.
float glimmers(vec2 uv, float t) {
  vec2 cell = floor(uv);
  float seed = fract(sin(dot(cell, vec2(41.3, 73.1))) * 1387.46);
  vec2 p = abs(fract(uv) - .5 + .29 * sin(seed * vec2(52., 21.) + t));
  float twinkle = .5 + .5 * sin(t * 2. + seed * 38.);
  float size = (.04 + .12 * twinkle) * smoothstep(.54,.91,seed);
  float d = length(p) + 32. * p.x * p.y;
  return (1. - smoothstep(.0, size + .001, d)) * twinkle;
}

vec3 portalLight(vec2 pos) {
  float t = gateTime;
  vec2 p = (pos - vec2(0.,2.2)) / vec2(1.55,2.1);
  p -= .04 * vec2(sin(t*.71), cos(t*.86));
  float r = length(p);
  // Twist broad ribbons into a bright vanishing point. Layer the finer
  // ripples at a different speed to let the surface flow as it turns.
  vec2 u = spin(6.6 * sqrt(r) - t * .46) * p;
  float a = atan(u.y, u.x + .00001);
  float mist = sin(6. * u.x + t*.57) * cos(8. * u.y - t*.43);
  float wave = 3. * a + 1.1 * mist + .35 * sin(7. * a + t*.6);
  float fold = .5 + .5 * cos(wave);
  float strand = .5 + .5 * sin(wave * 2. + 2. * mist - t*.8);
  vec3 c = mix(vec3(.015,.021,.19), vec3(.21,.045,.58), .5 + .5 * sin(a + mist));
  c = mix(c, vec3(.012,.39,.87), fold * .84);
  c += vec3(.04,.54,.67) * pow(fold, 5.) * (.45 + .55 * strand);
  c += vec3(.18,.22,.46) * pow(strand, 14.) * fold;
  c *= .58 + .42 * smoothstep(.08,.78,r);
  c += vec3(.02,.53,.98) * exp(-5. * r);
  c += vec3(.72,1.1,1.3) * exp(-17. * r);
  c += vec3(.75,1.,1.) * (1. - smoothstep(.0,.13,r + 95. * abs(p.x*p.y)));
  c += vec3(.85,1.1,1.4) * glimmers(spin(t*.065) * p * 7., t);

  // Follow the arch all the way down to the carved threshold.
  float edge = min(1.58 - length(vec2(pos.x,max(0.,pos.y-2.78))), pos.y-.16);
  float ripple = sin(pos.y*6. + t*1.7 + pos.x*3.) * .021;
  float d = max(0.,edge + ripple);
  c += vec3(.01,.49,.78) * exp(-6. * d);
  return mix(c,vec3(.39,1.2,1.35),1. - smoothstep(.0,.09,d));
}
`;
