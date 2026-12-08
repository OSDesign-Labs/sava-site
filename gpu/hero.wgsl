// SAVÁ hero print, WebGPU path (vgpu effect).
// Her wave print, live. Inside the lens, and during the intro, it becomes the diagonal SAVÁ monogram.
// Kept numerically identical to the WebGL fallback in js/main.js (same noise, same constants).

struct Hero {
  time: f32,
  aspect: f32,
  scale: f32,
  r: f32,
  lens: vec2f,
  structure: f32,
  pad: f32,
}
@group(0) @binding(0) var<uniform> hero: Hero;

const COBALT = vec3f(0.1333, 0.3490, 0.6275); // #2259a0
const OCHRE = vec3f(0.9529, 0.6314, 0.1804);  // #f3a12e

// Ashima / Stefan Gustavson 3D simplex noise, ported from the GLSL version so both paths match.
fn mod289_3(x: vec3f) -> vec3f { return x - floor(x * (1.0 / 289.0)) * 289.0; }
fn mod289_4(x: vec4f) -> vec4f { return x - floor(x * (1.0 / 289.0)) * 289.0; }
fn permute4(x: vec4f) -> vec4f { return mod289_4(((x * 34.0) + 1.0) * x); }
fn taylorInvSqrt4(r: vec4f) -> vec4f { return 1.79284291400159 - 0.85373472095314 * r; }

fn snoise(v: vec3f) -> f32 {
  let C = vec2f(1.0 / 6.0, 1.0 / 3.0);
  let D = vec4f(0.0, 0.5, 1.0, 2.0);
  var i = floor(v + dot(v, C.yyy));
  let x0 = v - i + dot(i, C.xxx);
  let g = step(x0.yzx, x0.xyz);
  let l = 1.0 - g;
  let i1 = min(g.xyz, l.zxy);
  let i2 = max(g.xyz, l.zxy);
  let x1 = x0 - i1 + C.xxx;
  let x2 = x0 - i2 + C.yyy;
  let x3 = x0 - D.yyy;
  i = mod289_3(i);
  let p = permute4(permute4(permute4(i.z + vec4f(0.0, i1.z, i2.z, 1.0)) + i.y + vec4f(0.0, i1.y, i2.y, 1.0)) + i.x + vec4f(0.0, i1.x, i2.x, 1.0));
  let n_ = 0.142857142857;
  let ns = n_ * D.wyz - D.xzx;
  let j = p - 49.0 * floor(p * ns.z * ns.z);
  let x_ = floor(j * ns.z);
  let y_ = floor(j - 7.0 * x_);
  let x = x_ * ns.x + ns.yyyy;
  let y = y_ * ns.x + ns.yyyy;
  let h = 1.0 - abs(x) - abs(y);
  let b0 = vec4f(x.xy, y.xy);
  let b1 = vec4f(x.zw, y.zw);
  let s0 = floor(b0) * 2.0 + 1.0;
  let s1 = floor(b1) * 2.0 + 1.0;
  let sh = -step(h, vec4f(0.0));
  let a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  let a1 = b1.xzyw + s1.xzyw * sh.zzww;
  var p0 = vec3f(a0.xy, h.x);
  var p1 = vec3f(a0.zw, h.y);
  var p2 = vec3f(a1.xy, h.z);
  var p3 = vec3f(a1.zw, h.w);
  let norm = taylorInvSqrt4(vec4f(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  var m = max(0.6 - vec4f(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), vec4f(0.0));
  m = m * m;
  return 42.0 * dot(m * m, vec4f(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// Distance to the strokes of her logotype, in the logotype's own 0..392 x -26..80 space.
const SEGS = array<vec4f, 20>(
  vec4f(86.0, 4.5, 19.0, 4.5), vec4f(19.0, 4.5, 8.7, 8.7), vec4f(8.7, 8.7, 4.5, 19.0), vec4f(4.5, 19.0, 4.5, 23.5),
  vec4f(4.5, 23.5, 8.7, 33.8), vec4f(8.7, 33.8, 19.0, 38.0), vec4f(19.0, 38.0, 69.0, 38.0), vec4f(69.0, 38.0, 79.3, 42.2),
  vec4f(79.3, 42.2, 83.5, 52.5), vec4f(83.5, 52.5, 83.5, 57.0), vec4f(83.5, 57.0, 79.3, 67.3), vec4f(79.3, 67.3, 69.0, 71.5),
  vec4f(69.0, 71.5, 2.0, 71.5),
  vec4f(100.0, 76.0, 145.0, 4.0), vec4f(145.0, 4.0, 190.0, 76.0),
  vec4f(196.0, 4.0, 241.0, 76.0), vec4f(241.0, 76.0, 286.0, 4.0),
  vec4f(292.0, 76.0, 337.0, 4.0), vec4f(337.0, 4.0, 382.0, 76.0),
  vec4f(349.0, -9.0, 373.0, -21.0),
);

fn segDist(q: vec2f, s: vec4f) -> f32 {
  let a = s.xy; let b = s.zw;
  let pa = q - a; let ba = b - a;
  let t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * t);
}

fn wordmarkDist(q: vec2f) -> f32 {
  var d = 1e9;
  for (var k = 0; k < 20; k++) { d = min(d, segDist(q, SEGS[k])); }
  return d;
}

fn wave(p: vec2f) -> f32 {
  let w1 = snoise(vec3f(p.x * 1.3, p.y * 3.4, hero.time * 0.06));
  let w2 = snoise(vec3f(p.x * 3.6, p.y * 11.0, hero.time * 0.09 + 4.0));
  let f = p.x * 17.0 + w1 * 1.3 + w2 * 0.42;
  let s = abs(fract(f) - 0.5) * 2.0;
  let thr = 0.56 + 0.16 * snoise(vec3f(p.x * 2.2, p.y * 5.0, 9.0));
  let aa = fwidth(f) * 1.6;
  return smoothstep(thr - aa, thr + aa, s);
}

fn monogram(p: vec2f) -> f32 {
  // her name on a steep diagonal, rows staggered, as on the monogram kaftan
  let a = -0.98;
  let R = mat2x2f(cos(a), sin(a), -sin(a), cos(a));
  var r = (R * p) * vec2f(3.3, 9.85);
  r.x += (floor(r.y) - 2.0 * floor(floor(r.y) / 2.0)) * 0.5;
  let fr = fract(r);
  let q = vec2f(fr.x, 1.0 - fr.y) * vec2f(448.0, 150.0) - vec2f(30.0, 48.0); // glyph space is y-down
  let d = wordmarkDist(q);
  let aa = fwidth(d) * 0.8 + 0.5;
  return 1.0 - smoothstep(6.5 - aa, 6.5 + aa, d);
}

@fragment fn fs_main(@location(0) uvTop: vec2f) -> @location(0) vec4f {
  let uv = vec2f(uvTop.x, 1.0 - uvTop.y); // vgpu uv is top-origin; the design math is bottom-origin
  let p = vec2f(uv.x * hero.aspect, uv.y) / hero.scale;
  let l = vec2f(hero.lens.x * hero.aspect, hero.lens.y) / hero.scale;
  let d = distance(p, l) + snoise(vec3f(p * 6.0, hero.time * 0.2)) * 0.012;
  let R = hero.r / hero.scale;
  let lens = 1.0 - smoothstep(R - 0.004, R + 0.004, d);
  let fieldN = snoise(vec3f(p * 1.4, 2.0)) * 0.5 + 0.5;
  let intro = smoothstep(fieldN - 0.04, fieldN + 0.04, hero.structure);
  let m = max(lens, intro);
  let ink = mix(wave(p), monogram(p), m);
  var col = mix(COBALT, vec3f(1.0), ink);
  let seam = (1.0 - smoothstep(0.0, 0.006, abs(d - R - 0.006))) * step(0.01, R);
  let iseam = (1.0 - smoothstep(0.0, 0.012, abs(fieldN - hero.structure))) * step(-0.05, hero.structure) * step(hero.structure, 1.05);
  col = mix(col, OCHRE, max(seam, iseam));
  return vec4f(col, 1.0);
}
