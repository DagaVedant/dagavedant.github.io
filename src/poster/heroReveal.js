// Wipe the hero and water follows your cursor: droplets with weight, momentum and surface tension that run
// together, slide down and dry up. Through them you see the person as a circuit, traced from SmartBin's real
// board, with SmartBin's real firmware all around.
import * as THREE from "three";
import { FULLSCREEN } from "./ripples";
import code from "./assets/smartbin-main.txt?raw";
import traces from "./assets/smartbin-traces.svg";

const STREAM = code.replace(/\s+/g, " ");

/* ---------- the water: lengths are in hero heights, y points up ---------- */

const MAX = 200;
const REACH = 0.1; // how far droplets feel each other
const REST = 0.052; // how close they like to sit
const GRAVITY = -1.5;
const DRAG = 2.6; // clinging to the glass

export function createDrops() {
  const drops = [];
  return {
    drops,
    add(x, y, vx, vy, size) {
      if (drops.length >= MAX) drops.shift();
      const life = 1.1 + Math.random() * 0.9;
      drops.push({ x, y, vx, vy, size, life, full: life });
    },
    step(dt) {
      for (let i = 0; i < drops.length; i += 1) {
        const a = drops[i];
        for (let j = i + 1; j < drops.length; j += 1) {
          const b = drops[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > REACH * REACH || d2 < 1e-9) continue;
          const d = Math.sqrt(d2);
          // too close pushes apart, a little apart pulls together: that pull is the surface tension
          const force = d < REST ? -26 * (1 - d / REST) : 5 * (1 - (d - REST) / (REACH - REST));
          const near = 1 - d / REACH;
          const fx = (dx / d) * force + (b.vx - a.vx) * near * 5;
          const fy = (dy / d) * force + (b.vy - a.vy) * near * 5;
          a.vx += fx * dt * 0.5;
          a.vy += fy * dt * 0.5;
          b.vx -= fx * dt * 0.5;
          b.vy -= fy * dt * 0.5;
        }
      }
      const slow = Math.exp(-DRAG * dt);
      for (let i = drops.length - 1; i >= 0; i -= 1) {
        const p = drops[i];
        p.vy += GRAVITY * dt;
        p.vx *= slow;
        p.vy *= slow;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0 || p.y < -0.2) drops.splice(i, 1);
      }
    },
  };
}

const BLOB_VERTEX = /* glsl */ `
  uniform float uAspect;
  uniform float uPixels;
  void main() {
    gl_Position = vec4(position.x / uAspect * 2.0 - 1.0, position.y * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = position.z * 2.0 * uPixels;
  }
`;
const BLOB_FRAGMENT = /* glsl */ `
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float d = max(0.0, 1.0 - dot(p, p));
    gl_FragColor = vec4(d * d, 0.0, 0.0, 1.0);
  }
`;

/* ---------- the surface ---------- */

const SHOW = /* glsl */ `
  uniform sampler2D uField;
  uniform sampler2D uUnder;
  uniform sampler2D uGlow;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform float uTime;
  uniform vec2 uHeart;
  uniform vec4 uKeep[3];
  varying vec2 vUv;
  // the words in the corners must stay readable, so the water runs dry before it reaches them
  float dry(vec2 uv, vec4 r) {
    vec2 d = max(r.xy - uv, uv - r.zw) * vec2(uAspect, 1.0);
    return smoothstep(0.0, 0.06, length(max(d, 0.0)));
  }
  const float EDGE = 0.34;
  void main() {
    float field = texture2D(uField, vUv).x;
    float around = texture2D(uField, vUv + vec2(-0.003, 0.010)).x;
    if (max(field, around) < EDGE * 0.4) discard;
    float keep = dry(vUv, uKeep[0]) * dry(vUv, uKeep[1]) * dry(vUv, uKeep[2]);
    field *= keep;
    float soft = max(fwidth(field), 0.004);
    float shape = smoothstep(EDGE - soft, EDGE + soft, field);
    float shadow = smoothstep(EDGE * 0.45, EDGE, around * keep) * 0.26 * (1.0 - shape);
    if (shape + shadow <= 0.003) discard;

    // thickness rises steeply at the edge and levels off, like a drop on glass
    vec2 e = uTexel * 1.5;
    vec2 g = vec2(texture2D(uField, vUv + vec2(e.x, 0.0)).x - texture2D(uField, vUv - vec2(e.x, 0.0)).x, texture2D(uField, vUv + vec2(0.0, e.y)).x - texture2D(uField, vUv - vec2(0.0, e.y)).x) / (2.0 * e.y);
    vec3 n = normalize(vec3(-g * exp(-max(field - EDGE, 0.0) * 2.4) * 0.085, 1.0));

    vec2 bend = n.xy / vec2(uAspect, 1.0) * -0.034;
    vec2 at = vUv + bend;
    vec3 col = vec3(texture2D(uUnder, vUv + bend * 0.95).r, texture2D(uUnder, at).g, texture2D(uUnder, vUv + bend * 1.05).b);

    // current runs outward through the traces
    float far = length((at - uHeart) * vec2(uAspect, 1.0));
    col += texture2D(uGlow, at).rgb * (0.12 + pow(0.5 + 0.5 * sin(far * 26.0 - uTime * 4.2), 7.0) * 0.95);

    float shine = pow(max(dot(reflect(-normalize(vec3(-0.45, 0.75, 0.62)), n), vec3(0.0, 0.0, 1.0)), 0.0), 40.0);
    float under = pow(max(dot(reflect(-normalize(vec3(0.5, -0.8, 0.5)), n), vec3(0.0, 0.0, 1.0)), 0.0), 16.0);
    col *= 1.0 - (1.0 - n.z) * 0.6;
    col += vec3(1.0, 1.0, 0.98) * shine + vec3(0.35, 0.75, 0.76) * under * 0.5;
    gl_FragColor = vec4(col * shape, shape + shadow);
  }
`;

/* ---------- what is under it ---------- */

const KEYWORDS = /^(void|bool|int|float|char|const|static|struct|class|public|private|return|if|else|while|for|true|false|override|using|namespace|constexpr|extern|sizeof|nullptr)$/;

// One colored word at a time, wrapped edge to edge like a full screen of source.
function writeCode(g, width, height, size, colors) {
  g.font = `600 ${size}px ui-monospace, Consolas, monospace`;
  g.textBaseline = "top";
  const cell = g.measureText("0").width;
  const words = STREAM.match(/"[^"]*"|\w+|[^\w\s]+|\s+/g);
  let i = 0;
  for (let y = 4; y < height; y += size * 1.5)
    for (let x = 0; x < width; i += 1) {
      const word = words[i % words.length];
      if (word.trim()) {
        g.fillStyle = word[0] === '"' || /^\d/.test(word) ? colors.value : KEYWORDS.test(word) ? colors.keyword : /^\w/.test(word) ? colors.name : colors.mark;
        g.fillText(word, x, y);
      }
      x += word.length * cell;
    }
}

const wait = (img) => (img.complete ? Promise.resolve() : new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; }));
const layer = (width, height) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height)) });

// The photo's own light and shade, remapped to deep water colors.
function duotone(photo, width, height) {
  const canvas = layer(width, height);
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(photo, 0, 0, canvas.width, canvas.height);
  const image = g.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;
  const stops = [[4, 18, 32], [9, 58, 72], [46, 138, 142], [190, 236, 230]];
  for (let i = 0; i < data.length; i += 4) {
    const lum = (data[i] * 0.3 + data[i + 1] * 0.55 + data[i + 2] * 0.15) / 255;
    const t = Math.min(2.999, Math.max(0, (lum - 0.04) * 1.15) ** 0.95 * 3);
    const k = Math.floor(t);
    for (let c = 0; c < 3; c += 1) data[i + c] = stops[k][c] + (stops[k + 1][c] - stops[k][c]) * (t - k);
  }
  g.putImageData(image, 0, 0);
  return canvas;
}

// Paints the hidden layer to match where everything sits on the page right now, in short bursts so nothing stutters.
const breathe = () => new Promise((resolve) => setTimeout(resolve, 0));
async function paintUnder(canvas, glow, hero, photo, board, scale) {
  const box = hero.getBoundingClientRect();
  for (const c of [canvas, glow]) {
    c.width = Math.round(box.width * scale);
    c.height = Math.round(box.height * scale);
  }
  const g = canvas.getContext("2d");
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.fillStyle = "#06182a";
  g.fillRect(0, 0, box.width, box.height);
  const size = box.width < 760 ? 10 : 14;
  writeCode(g, box.width, box.height, size, { name: "#6fb0b3", keyword: "#f2f8f8", value: "#ffb84d", mark: "#3f7a82" });

  await breathe();

  // the name stays readable: lit letters with brighter code
  const word = hero.querySelector("h1 svg").getBoundingClientRect();
  const letters = layer(canvas.width, canvas.height);
  const l = letters.getContext("2d");
  l.setTransform(scale, 0, 0, scale, 0, 0);
  l.font = '800 100px "Bricolage Grotesque", sans-serif';
  l.fontStretch = "condensed";
  const m = l.measureText("VEDANT");
  l.save();
  l.translate(word.left - box.left, word.top - box.top + (word.height * 284) / 290);
  l.scale(word.width / m.width, (word.width / 1000) * 3.92);
  l.fillStyle = "#17717a";
  l.fillText("VEDANT", 0, 0);
  l.restore();
  l.globalCompositeOperation = "source-atop";
  writeCode(l, box.width, box.height, size, { name: "#c9ecea", keyword: "#ffffff", value: "#ffd08a", mark: "#5fb0b3" });
  g.drawImage(letters, 0, 0, box.width, box.height);

  await breathe();

  // the person, with the board's copper laid over their own light and shade
  const at = photo.getBoundingClientRect();
  const person = duotone(photo, at.width * scale, at.height * scale);
  await breathe();
  const copper = layer(person.width, person.height);
  const c = copper.getContext("2d");
  const wide = person.width * 0.4;
  const tall = wide * 0.8;
  for (let row = 0; row < 4; row += 1)
    for (let column = 0; column < 3; column += 1) {
      c.save();
      c.translate(person.width * (0.12 + (row % 2) * -0.14) + wide * (column + 0.5), person.height * 0.16 + tall * (row + 0.5));
      if ((row + column) % 2) c.rotate(Math.PI);
      c.drawImage(board, -wide / 2, -tall / 2, wide, tall);
      c.restore();
    }
  // thin it out over the face, so the smile still comes through
  c.globalCompositeOperation = "destination-out";
  const face = c.createRadialGradient(person.width * 0.5, person.height * 0.5, person.width * 0.09, person.width * 0.5, person.height * 0.5, person.width * 0.21);
  face.addColorStop(0, "rgb(0 0 0 / 0.86)");
  face.addColorStop(1, "rgb(0 0 0 / 0)");
  c.fillStyle = face;
  c.fillRect(0, 0, copper.width, copper.height);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(photo, 0, 0, copper.width, copper.height);
  const p = person.getContext("2d");
  p.globalCompositeOperation = "source-atop";
  p.globalAlpha = 0.8;
  p.drawImage(copper, 0, 0);
  g.shadowColor = "#5fd0cf";
  g.shadowBlur = 22 * scale;
  g.drawImage(person, at.left - box.left, at.top - box.top, at.width, at.height);
  g.shadowBlur = 0;

  await breathe();

  const light = glow.getContext("2d");
  light.setTransform(scale, 0, 0, scale, 0, 0);
  light.fillStyle = "#000";
  light.fillRect(0, 0, box.width, box.height);
  light.globalCompositeOperation = "lighter";
  light.filter = `blur(${3 * scale}px)`;
  light.drawImage(copper, at.left - box.left, at.top - box.top, at.width, at.height);
  light.filter = "none";
  light.globalAlpha = 0.6;
  light.drawImage(copper, at.left - box.left, at.top - box.top, at.width, at.height);
}

export async function createReveal(canvas, hero) {
  const photo = hero.querySelector(".photo");
  const board = new Image();
  board.src = traces;
  await Promise.all([wait(photo), wait(board), document.fonts.ready]);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  renderer.autoClear = false;
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(scale);
  const small = window.innerWidth < 760;
  const reach = small ? 0.62 : 1;
  const field = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, format: THREE.RedFormat, depthBuffer: false });
  const camera = new THREE.Camera();

  const water = createDrops();
  const spots = new Float32Array((MAX + 1) * 3);
  const blobs = new THREE.BufferGeometry();
  blobs.setAttribute("position", new THREE.BufferAttribute(spots, 3).setUsage(THREE.DynamicDrawUsage));
  const aspect = { value: 1 };
  const blobMaterial = new THREE.ShaderMaterial({ uniforms: { uAspect: aspect, uPixels: { value: 1 } }, vertexShader: BLOB_VERTEX, fragmentShader: BLOB_FRAGMENT, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const points = new THREE.Points(blobs, blobMaterial);
  points.frustumCulled = false;
  const blobScene = new THREE.Scene().add(points);

  const under = new THREE.CanvasTexture(document.createElement("canvas"));
  const glow = new THREE.CanvasTexture(document.createElement("canvas"));
  const uniforms = {
    uField: { value: field.texture },
    uUnder: { value: under },
    uGlow: { value: glow },
    uTexel: { value: new THREE.Vector2() },
    uAspect: aspect,
    uTime: { value: 0 },
    uHeart: { value: new THREE.Vector2(0.5, 0.5) },
    uKeep: { value: [0, 1, 2].map(() => new THREE.Vector4(-9, -9, -8, -8)) },
  };
  const plane = new THREE.PlaneGeometry(2, 2);
  const showMaterial = new THREE.ShaderMaterial({ uniforms, vertexShader: FULLSCREEN, fragmentShader: SHOW, depthTest: false, depthWrite: false, transparent: true, premultipliedAlpha: true });
  const sheet = new THREE.Mesh(plane, showMaterial);
  sheet.frustumCulled = false;
  const showScene = new THREE.Scene().add(sheet);

  let painting = 0;
  async function size() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const turn = (painting += 1);
    renderer.setSize(w, h, false);
    aspect.value = w / h;
    const rows = Math.min(360, Math.round(h * 0.4));
    field.setSize(Math.round(rows * aspect.value), rows);
    blobMaterial.uniforms.uPixels.value = rows;
    uniforms.uTexel.value.set(1 / field.width, 1 / rows);
    const box = hero.getBoundingClientRect();
    const at = photo.getBoundingClientRect();
    uniforms.uHeart.value.set((at.left + at.width * 0.53 - box.left) / w, 1 - (at.top + at.height * 0.62 - box.top) / h);
    ["nav", ".copy", ".wins"].forEach((selector, i) => {
      const r = hero.querySelector(selector).getBoundingClientRect();
      if (r.width) uniforms.uKeep.value[i].set((r.left - box.left) / w, 1 - (r.bottom - box.top) / h, (r.right - box.left) / w, 1 - (r.top - box.top) / h);
      else uniforms.uKeep.value[i].set(-9, -9, -8, -8);
    });
    const [a, b] = [document.createElement("canvas"), document.createElement("canvas")];
    await paintUnder(a, b, hero, photo, board, scale);
    if (turn !== painting) return;
    under.dispose();
    glow.dispose();
    under.image = a;
    glow.image = b;
    under.needsUpdate = true;
    glow.needsUpdate = true;
  }

  const hand = { x: 0, y: 0, vx: 0, vy: 0, grip: 0, still: 9, known: false };
  let spill = 0; // path length not yet turned into droplets
  let touched = false;
  let hint = -1; // seconds into the stroke that shows people the trick
  let frame = 0;
  let last = 0;
  let owed = 0;
  let drawn = false;

  function pour(x, y, dt) {
    if (!hand.known) Object.assign(hand, { x, y, vx: 0, vy: 0, known: true });
    const dx = x - hand.x;
    const dy = y - hand.y;
    const far = Math.hypot(dx, dy);
    const mix = Math.min(1, dt * 30);
    hand.vx += (THREE.MathUtils.clamp(dx / Math.max(dt, 0.004), -4, 4) - hand.vx) * mix;
    hand.vy += (THREE.MathUtils.clamp(dy / Math.max(dt, 0.004), -4, 4) - hand.vy) * mix;
    spill += far;
    const gap = 0.02 * reach;
    for (let s = gap; spill >= gap; spill -= gap, s += gap) {
      const k = far ? Math.min(1, s / far) : 1;
      const side = (Math.random() - 0.5) * 0.09 * reach;
      water.add(hand.x + dx * k + (far ? (-dy / far) * side : 0), hand.y + dy * k + (far ? (dx / far) * side : 0), hand.vx * 0.32 + (Math.random() - 0.5) * 0.12, hand.vy * 0.32 + (Math.random() - 0.5) * 0.12, (0.085 + Math.random() * 0.05) * reach);
    }
    hand.x = x;
    hand.y = y;
    if (far > 0.0005) hand.still = 0;
  }

  let pointer = null;
  function advance(dt) {
    if (hint >= 0) {
      const t = (hint += dt) / 1.5;
      if (touched || t > 1) hint = -1;
      else {
        const ease = t * t * (3 - 2 * t);
        pour((uniforms.uHeart.value.x + (small ? 0.5 : 0.22) * (ease - 0.5)) * aspect.value, 0.6 + Math.sin(ease * 8.5) * (small ? 0.09 : 0.15), dt);
      }
    }
    if (pointer) pour(pointer.x * aspect.value, pointer.y, dt);
    pointer = null;
    hand.still += dt;
    // the bead under the cursor swells as you move and lets go when you stop
    hand.grip += ((hand.still < 0.35 ? 1 : 0) - hand.grip) * Math.min(1, dt * (hand.still < 0.35 ? 14 : 5));
    owed = Math.min(owed + dt, 1 / 20);
    for (; owed >= 1 / 120; owed -= 1 / 120) water.step(1 / 120);
    uniforms.uTime.value += dt;
  }

  function draw() {
    let count = 0;
    let left = 9;
    let right = -9;
    let low = 9;
    let high = -9;
    const put = (x, y, r) => {
      spots.set([x, y, r], count * 3);
      count += 1;
      left = Math.min(left, x - r);
      right = Math.max(right, x + r);
      low = Math.min(low, y - r);
      high = Math.max(high, y + r);
    };
    // drawn a moment ahead, so motion stays even at any refresh rate
    for (const p of water.drops) put(p.x + p.vx * owed, p.y + p.vy * owed, p.size * Math.min(1, p.life * 1.6, (p.full - p.life) * 14 + 0.35));
    if (hand.grip > 0.02) put(hand.x, hand.y, 0.2 * reach * hand.grip);
    if (!count && !drawn) return;
    drawn = count > 0;
    renderer.setScissorTest(false);
    renderer.setRenderTarget(null);
    renderer.clear();
    if (!count) return;
    blobs.setDrawRange(0, count);
    blobs.attributes.position.needsUpdate = true;
    renderer.setRenderTarget(field);
    renderer.clear();
    renderer.render(blobScene, camera);
    renderer.setRenderTarget(null);
    // only the wet part of the screen is worth shading
    const h = canvas.clientHeight;
    renderer.setScissorTest(true);
    renderer.setScissor(left * h - 4, low * h - 16, (right - left) * h + 8, (high - low) * h + 24);
    renderer.render(showScene, camera);
  }

  const tick = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (dt && (pointer || hint >= 0 || water.drops.length || hand.grip > 0.02)) advance(dt);
    draw();
    frame = requestAnimationFrame(tick);
  };
  const move = (e) => {
    const box = canvas.getBoundingClientRect();
    if (!touched) hand.known = false;
    touched = true;
    pointer = { x: (e.clientX - box.left) / box.width, y: 1 - (e.clientY - box.top) / box.height };
  };
  const down = (e) => {
    hand.known = false;
    move(e);
  };
  const leave = () => {
    hand.known = false;
  };

  await size();
  const sizes = new ResizeObserver(() => {
    if (canvas.clientWidth && Math.abs(canvas.clientWidth / canvas.clientHeight - aspect.value) + Math.abs(canvas.width - Math.floor(canvas.clientWidth * scale)) > 0.001) size();
  });
  const views = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  });
  hero.addEventListener("pointermove", move);
  hero.addEventListener("pointerdown", down);
  hero.addEventListener("pointerleave", leave);
  sizes.observe(canvas);
  views.observe(canvas);
  if (window.scrollY < 100) hint = 0;

  return () => {
    cancelAnimationFrame(frame);
    sizes.disconnect();
    views.disconnect();
    hero.removeEventListener("pointermove", move);
    hero.removeEventListener("pointerdown", down);
    hero.removeEventListener("pointerleave", leave);
    [field, blobs, blobMaterial, under, glow, plane, showMaterial, renderer].forEach((x) => x.dispose());
  };
}
