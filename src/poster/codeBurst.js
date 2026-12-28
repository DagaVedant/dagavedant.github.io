// Blows a picture apart into flying source code. Every letter is moved by the GPU,
// so thousands of them stay smooth at any refresh rate.
import source from "./assets/smartbin-main.txt?raw";

const CODE = source.replace(/\s+/g, "");
const PAD = 400;
const LETTERS = 9000;
const SIDE = 8; // the letter sheet is SIDE x SIDE
export const wantsMotion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const VERTEX = `
  attribute vec2 aAt;
  attribute vec4 aFly; // where it flies to, how much it grows, its delay
  attribute vec3 aColor;
  attribute float aLetter;
  uniform vec2 uView;
  uniform vec2 uOrigin;
  uniform float uScale;
  uniform float uCell;
  uniform float uTime;
  varying vec3 vColor;
  varying float vLetter;
  varying float vAlpha;
  varying float vSolid;
  void main() {
    float t = clamp((uTime - aFly.w) / ${(0.58).toFixed(2)}, 0.0, 1.0);
    // thrown, then slowed by the air
    float spread = 1.0 - exp(-3.6 * t);
    vec2 side = vec2(-aFly.y, aFly.x) * 0.12 * t * spread;
    vec2 p = aAt + aFly.xy * spread + side + vec2(0.0, 190.0 * t * t);
    float size = uCell * (1.0 + spread * aFly.z);
    vSolid = 1.0 - smoothstep(0.0, 0.05, spread);
    vAlpha = step(0.0, uTime - aFly.w) * (1.0 - smoothstep(0.45, 1.0, t));
    vColor = aColor;
    vLetter = aLetter;
    vec2 at = (p + uOrigin) / uView * 2.0 - 1.0;
    gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
    gl_PointSize = size * uScale * mix(1.35, 1.08, vSolid);
  }
`;
const FRAGMENT = `
  precision mediump float;
  uniform sampler2D uSheet;
  varying vec3 vColor;
  varying float vLetter;
  varying float vAlpha;
  varying float vSolid;
  void main() {
    vec2 cell = vec2(mod(vLetter, ${SIDE}.0), floor(vLetter / ${SIDE}.0));
    float ink = texture2D(uSheet, (cell + gl_PointCoord) / ${SIDE}.0).a;
    float a = mix(ink, 1.0, vSolid) * vAlpha; // whole pixels first, letters as they leave
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

const letters = [...new Set(CODE)].slice(0, SIDE * SIDE);
function letterSheet() {
  const sheet = document.createElement("canvas");
  sheet.width = sheet.height = 512;
  const g = sheet.getContext("2d");
  const cell = 512 / SIDE;
  g.font = `700 ${cell * 0.86}px ui-monospace, Consolas, monospace`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  letters.forEach((letter, i) => g.fillText(letter, ((i % SIDE) + 0.5) * cell, (Math.floor(i / SIDE) + 0.5) * cell));
  return sheet;
}

const idle = []; // finished layers, kept for the next burst
function createLayer() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "absolute", left: "0", pointerEvents: "none", zIndex: "5" });
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letterSheet());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  [["aAt", 2, 0], ["aFly", 4, 8], ["aColor", 3, 24], ["aLetter", 1, 36]].forEach(([name, size, offset]) => {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 40, offset);
  });
  const uniform = (name, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(program, name), ...v);
  return { canvas, gl, uniform };
}

// The part of the element the picture really covers, given object-fit: contain.
function pictureBox(el) {
  const box = el.getBoundingClientRect();
  if (!el.naturalWidth) return { x: box.left, y: box.top, width: box.width, height: box.height, left: 0, top: 0 };
  const k = Math.min(box.width / el.naturalWidth, box.height / el.naturalHeight);
  const width = el.naturalWidth * k;
  const height = el.naturalHeight * k;
  const [px, py] = getComputedStyle(el).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
  const left = (box.width - width) * px;
  const top = (box.height - height) * py;
  return { x: box.left + left, y: box.top + top, width, height, left, top };
}

function sample(picture, columns, rows) {
  const small = document.createElement("canvas");
  small.width = columns;
  small.height = rows;
  const g = small.getContext("2d", { willReadFrequently: true });
  g.drawImage(picture, 0, 0, columns, rows);
  return g.getImageData(0, 0, columns, rows).data;
}

// Blows the element's picture apart from (x, y). The element is eaten away exactly where the letters leave.
function burst(el, { x, y, duration, picture = el }) {
  const box = pictureBox(el);
  const layer = idle.pop() ?? createLayer();
  if (!layer || !box.width || !box.height) {
    el.style.opacity = "";
    return Promise.resolve();
  }
  const { canvas, gl, uniform } = layer;
  // spend the letters on the part of the picture that is not see-through
  const rough = sample(picture, 48, 48);
  let filled = 0;
  for (let i = 3; i < rough.length; i += 4) filled += rough[i] > 40 ? 1 : 0;
  const cell = Math.max(5, Math.sqrt((box.width * box.height * filled) / (48 * 48) / LETTERS));
  const columns = Math.round(box.width / cell);
  const rows = Math.round(box.height / cell);
  const pixels = sample(picture, columns, rows);
  const from = { x: (x ?? box.x + box.width / 2) - box.x, y: (y ?? box.y + box.height / 2) - box.y };
  const reach = Math.hypot(Math.max(from.x, box.width - from.x), Math.max(from.y, box.height - from.y));

  const data = [];
  for (let row = 0; row < rows; row += 1)
    for (let column = 0; column < columns; column += 1) {
      const i = (row * columns + column) * 4;
      if (pixels[i + 3] < 40) continue;
      const gx = (column + 0.5) * cell;
      const gy = (row + 0.5) * cell;
      const away = Math.hypot(gx - from.x, gy - from.y) || 1;
      const force = (0.35 + Math.random()) * (240 + 60000 / (away + 160));
      const wait = (away / reach) * 0.26;
      data.push(gx, gy);
      data.push(((gx - from.x) / away) * force + (Math.random() - 0.5) * 110, ((gy - from.y) / away) * force + (Math.random() - 0.5) * 110, 0.4 + Math.random() * 2.4, wait);
      data.push(pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255);
      data.push(letters.indexOf(CODE[(row * columns + column) % CODE.length]));
    }
  const count = data.length / 10;

  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  const width = document.documentElement.clientWidth;
  const height = box.height + PAD * 2;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  Object.assign(canvas.style, { top: `${box.y + window.scrollY - PAD}px`, width: `${width}px`, height: `${height}px` });
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  uniform("uView", width, height);
  uniform("uOrigin", box.x, PAD);
  uniform("uScale", scale);
  uniform("uCell", cell);

  const soft = 24;
  const cover = (t) => {
    const r = (t / 0.26) * reach;
    return `radial-gradient(circle at ${box.left + from.x}px ${box.top + from.y}px, transparent ${r - soft}px, #000 ${r}px)`;
  };
  const mask = (value) => {
    el.style.maskImage = value;
    el.style.webkitMaskImage = value;
  };

  return new Promise((resolve) => {
    let began = 0;
    const frame = (now) => {
      if (!began) {
        began = now;
        document.body.append(canvas);
      }
      const t = (now - began) / duration;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      uniform("uTime", t);
      gl.drawArrays(gl.POINTS, 0, count);
      mask(cover(t));
      el.style.opacity = "";
      if (t < 1) return requestAnimationFrame(frame);
      mask("");
      canvas.remove();
      idle.push(layer);
      return resolve();
    };
    requestAnimationFrame(frame);
  });
}

// A plain click blows the picture up, then opens the repo. Keyboard and new-tab clicks go straight there.
export function explodeThenOpen(e) {
  if (e.detail === 0 || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !wantsMotion()) return;
  const model = e.currentTarget.querySelector(".exploded.ready canvas");
  const el = model ?? e.currentTarget.querySelector("img");
  if (!model && (!el?.complete || !el.naturalWidth)) return;
  e.preventDefault();
  const { href } = e.currentTarget;
  const box = el.getBoundingClientRect();
  const inside = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top && e.clientY < box.bottom;
  burst(el, { duration: 1100, x: inside ? e.clientX : undefined, y: inside ? e.clientY : undefined, picture: model?.snapshot() });
  setTimeout(() => window.location.assign(href), 450);
}
