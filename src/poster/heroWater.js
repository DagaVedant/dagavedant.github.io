// The hero's sea: open water in true perspective, lit by a hazy sky, that ripples where you touch it.
import * as THREE from "three";
import { createRipples, FULLSCREEN } from "./ripples";

const HORIZON = 0.915; // height of the horizon in the picture
const LENS = 1.35;
const SPAN = 2.6; // how deep into the picture ripples reach, as the log of distance
const COLUMNS = 224;

// One tiling texture feeds everything fine: red is foam lace, green soft noise, blue and alpha the slope of small ripples.
const DETAIL = /* glsl */ `
  varying vec2 vUv;
  float hash(vec2 p, float period) {
    p = mod(p, period);
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p, float period) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(hash(i, period), hash(i + vec2(1, 0), period), f.x), mix(hash(i + vec2(0, 1), period), hash(i + vec2(1, 1), period), f.x), f.y);
  }
  float fbm(vec2 uv, float period) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) { s += a * noise(uv * period, period); period *= 2.0; a *= 0.5; }
    return s;
  }
  float cells(vec2 p, float period) {
    vec2 i = floor(p), f = fract(p);
    float a = 8.0, b = 8.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(x, y);
      vec2 o = vec2(hash(i + g, period), hash(i + g + 71.0, period));
      float d = length(g + o - f);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    return b - a;
  }
  float chop(vec2 uv) {
    vec2 bend = vec2(fbm(uv, 4.0), fbm(uv + 0.37, 4.0)) * 0.16;
    float n = fbm(uv + bend, 6.0);
    return mix(n, 1.0 - abs(n * 2.0 - 1.0), 0.55);
  }
  void main() {
    vec2 bend = vec2(fbm(vUv, 5.0), fbm(vUv + 0.53, 5.0)) - 0.5;
    vec2 p = vUv + bend * 0.13;
    float lace = clamp(1.0 - cells(p * 7.0, 7.0) * 1.7, 0.0, 1.0) * 0.6 + clamp(1.0 - cells(p * 19.0, 19.0) * 1.6, 0.0, 1.0) * 0.4;
    float e = 1.0 / 512.0;
    float h = chop(vUv);
    vec2 slope = vec2(chop(vUv + vec2(e, 0.0)) - h, chop(vUv + vec2(0.0, e)) - h) / e;
    gl_FragColor = vec4(lace, fbm(vUv, 4.0), clamp(slope * 0.06 + 0.5, 0.0, 1.0));
  }
`;

function bakeDetail(renderer) {
  const target = new THREE.WebGLRenderTarget(512, 512, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    anisotropy: 8,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: FULLSCREEN, fragmentShader: DETAIL }));
  quad.frustumCulled = false;
  renderer.setRenderTarget(target);
  renderer.render(new THREE.Scene().add(quad), new THREE.Camera());
  renderer.setRenderTarget(null);
  quad.geometry.dispose();
  quad.material.dispose();
  return target;
}

const WAVES = /* glsl */ `
  // Wave trains from 7 m down to 10 cm, each moving at the speed gravity gives its length. Every train pushes the
  // next ones along its slope, which pinches crests the way real ones do. A train fades out before it gets finer
  // than the pixels it covers.
  vec2 waves(vec2 p, float blur) {
    vec2 slope = vec2(0.0);
    float k = 0.9;
    float turn = 0.0;
    for (int i = 0; i < 12; i++) {
      float seen = 1.0 / (1.0 + blur * blur * k * k * 0.16);
      if (seen < 0.03) break;
      vec2 dir = vec2(sin(turn) * 0.85, 0.52 + 0.48 * cos(turn));
      dir = normalize(dir);
      float phase = dot(p, dir) * k - uTime * sqrt(9.8 * k) + turn * 3.1;
      float tilt = exp(sin(phase) - 1.0) * cos(phase);
      p += dir * tilt * 0.30 / k;
      slope += dir * tilt * seen * (0.135 - 0.005 * float(i));
      k *= 1.44;
      turn += 2.31;
    }
    return slope;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uDetail;
  uniform sampler2D uRipple;
  uniform vec2 uCell;
  uniform float uAspect;
  uniform float uRows;
  uniform float uTime;
  varying vec2 vUv;

  vec3 sky(float up) { return mix(vec3(0.815, 0.885, 0.895), vec3(0.545, 0.745, 0.800), smoothstep(0.0, 0.55, up)); }

  ${WAVES}
  void main() {
    float drop = ${HORIZON} - vUv.y;
    vec3 haze = sky(0.02);
    if (drop < 0.0) {
      float cloud = texture2D(uDetail, vec2(vUv.x * 0.22 * uAspect + uTime * 0.0012, vUv.y * 1.3)).g;
      gl_FragColor = vec4(mix(sky(-drop * 2.2), vec3(0.93, 0.955, 0.955), smoothstep(0.42, 0.72, cloud) * 0.45), 1.0);
      return;
    }
    drop = max(drop, 0.0016);
    float side = (vUv.x - 0.5) * uAspect / ${LENS};
    float far = ${LENS} / drop;
    vec2 p = vec2(side * far, -far) * 1.7; // meters, seen from 1.7 m up
    vec3 d = normalize(vec3(side, -drop / ${LENS}, -1.0));
    float blur = 1.7 * far * far / (${LENS} * uRows); // meters of sea one pixel covers

    vec4 c = texture2D(uDetail, p * 0.021 + uTime * vec2(-0.002, 0.005)); // slow gusts roughen some patches more than others
    vec2 slope = waves(p, blur) * (0.62 + 0.75 * c.g);

    // your ripples live in a grid that shrinks with distance, so every ring lies flat on the water
    float deep = log(${HORIZON} / drop) / ${SPAN};
    if (deep < 1.0) {
      vec2 at = vec2(vUv.x, deep);
      slope += vec2(texture2D(uRipple, at + vec2(uCell.x, 0.0)).r - texture2D(uRipple, at - vec2(uCell.x, 0.0)).r, texture2D(uRipple, at - vec2(0.0, uCell.y)).r - texture2D(uRipple, at + vec2(0.0, uCell.y)).r) * 2.6;
    }

    vec3 n = normalize(vec3(-slope.x, 1.0, -slope.y));
    // far off you see mostly the wave faces that lean toward you
    float lean = 0.10 * smoothstep(3.0, 40.0, far);
    float facing = clamp(dot(n, -d) + lean, 0.02, 1.0);
    float mirror = 0.02 + 0.98 * pow(1.0 - facing, 5.0);
    vec3 r = reflect(d, n);
    vec3 body = mix(vec3(0.235, 0.530, 0.555), vec3(0.475, 0.755, 0.740), smoothstep(-0.32, 0.36, slope.y * 0.9 + slope.x * 0.25 + (c.g - 0.5) * 0.18));
    vec3 col = mix(body, sky(abs(r.y) * 0.9 + lean * 1.4), min(1.0, mirror * 1.1 + 0.05));
    col = mix(col, haze, smoothstep(12.0, 260.0, far) * 0.72);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createHeroSea(canvas, hero) {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true, alpha: false });
  const detail = bakeDetail(renderer);
  let ripples = createRipples(renderer, COLUMNS, 512, 0.991);
  const uniforms = {
    uDetail: { value: detail.texture },
    uRipple: { value: ripples.texture },
    uCell: { value: new THREE.Vector2() },
    uAspect: { value: 1 },
    uRows: { value: 1 },
    uTime: { value: 40 },
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: FULLSCREEN, fragmentShader: FRAGMENT, depthTest: false }));
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);
  const camera = new THREE.Camera();
  const touches = [];
  let sharp = 0.8; // canvas pixels per CSS pixel; soft water does not need more
  let pace = 16;
  let frame = 0;
  let last = 0;
  let owed = 0;
  let from = null;

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(sharp);
    renderer.setSize(w, h, false);
    uniforms.uAspect.value = w / h;
    uniforms.uRows.value = h * sharp;
    // square cells on the water, whatever the window's shape
    const rows = Math.min(1024, Math.round((COLUMNS * SPAN) / (w / h / LENS)));
    ripples.dispose();
    ripples = createRipples(renderer, COLUMNS, rows, 0.991);
    uniforms.uCell.value.set(1 / COLUMNS, 1 / rows);
    renderer.render(scene, camera);
  };
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    // the sea moves slowly: 60 or 72 pictures a second is plenty, even on a 240 Hz screen
    if (last && now - last < 13) return;
    const gone = last ? now - last : 0;
    const dt = Math.min(0.05, gone / 1000);
    last = now;
    pace += (Math.min(gone, 60) - pace) * 0.04;
    if (pace > 26 && sharp > 0.5) {
      sharp = 0.5;
      pace = 16;
      size();
    }
    uniforms.uTime.value += dt;
    owed += dt;
    for (; owed >= 1 / 120; owed -= 1 / 120) ripples.step(touches.splice(0, 3));
    uniforms.uRipple.value = ripples.texture;
    renderer.render(scene, camera);
  };
  const move = (e) => {
    const box = canvas.getBoundingClientRect();
    const drop = HORIZON - (1 - (e.clientY - box.top) / box.height);
    const at = drop > 0.07 ? { u: (e.clientX - box.left) / box.width, v: Math.log(HORIZON / drop) / SPAN } : null;
    if (at && from) {
      const far = Math.hypot(at.u - from.u, (at.v - from.v) * 2);
      const steps = Math.min(6, Math.ceil(far / 0.012));
      // a hull pressing down: the water it moves springs back as rings
      for (let i = 1; i <= steps && touches.length < 18; i += 1) touches.push({ u: from.u + ((at.u - from.u) * i) / steps, v: from.v + ((at.v - from.v) * i) / steps, radius: 0.011, push: -Math.min(0.16, 0.03 + far * 1.6) });
    }
    from = at;
  };

  const sizes = new ResizeObserver(size);
  const views = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  });
  hero.addEventListener("pointermove", move);
  sizes.observe(canvas);
  size();
  views.observe(canvas);
  return {
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      hero.removeEventListener("pointermove", move);
      ripples.dispose();
      detail.dispose();
      quad.geometry.dispose();
      quad.material.dispose();
      renderer.dispose();
    },
  };
}
