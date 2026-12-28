// A real wave, playing at its own speed: draws the film's sky, then the award words, then the water in front of them.
// The film file holds the picture on top and, below it, a mask (white is water) for the band the skyline moves in.
import * as THREE from "three";
import { FULLSCREEN } from "./fullscreen.js";

const LIP = [0.493, 0.48, 0.472, 0.475, 0.474, 0.468, 0.46, 0.45, 0.493]; // height of the wave's lip in the picture, evenly through the film
const FONT = '"Bricolage Grotesque", system-ui, sans-serif';

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x, from, to) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

// How far each set of words is down behind the wave, at p through the film (0 to 1) on the given lap. They take turns.
export const place = (p, lap) => {
  const down = 1 - ease(p, 0.02, 0.15) + ease(p, 0.86, 0.98);
  return lap % 2 ? [1, down] : [down, 1];
};

const FRAGMENT = /* glsl */ `
  uniform sampler2D uFilm;
  uniform sampler2D uWords[2];
  uniform vec4 uAt[2]; // left, top, width, height on the screen
  uniform vec4 uCrop; // the part of the picture on screen: left, top, width, height
  varying vec2 vUv;
  float ink(sampler2D words, vec4 at, vec2 s) {
    vec2 w = (s - at.xy) / at.zw;
    return all(greaterThan(w, vec2(0.0))) && all(lessThan(w, vec2(1.0))) ? texture2D(words, vec2(w.x, 1.0 - w.y)).a : 0.0;
  }
  void main() {
    vec2 s = vec2(vUv.x, 1.0 - vUv.y);
    vec2 f = uCrop.xy + s * uCrop.zw;
    vec3 col = texture2D(uFilm, vec2(f.x, 1.0 - min(f.y, 0.998) * 5.0 / 7.0)).rgb;
    float band = clamp((f.y - 0.30) / 0.4, 0.004, 0.996);
    float water = texture2D(uFilm, vec2(f.x, (1.0 - band) * 2.0 / 7.0)).r;
    float words = max(ink(uWords[0], uAt[0], s), ink(uWords[1], uAt[1], s)) * (1.0 - water);
    col = mix(col, vec3(0.039, 0.125, 0.204), words * 0.96);
    gl_FragColor = vec4(col, 1.0);
  }
`;

// The words as big as they fit above the lip, on one line or two.
function drawWords(lines, texture, width, room, scale) {
  const g = texture.image.getContext("2d");
  const best = [[lines.join(" ")], lines]
    .map((set) => {
      g.font = `800 condensed 100px ${FONT}`;
      const wide = Math.max(...set.map((l) => g.measureText(l).width)) / 100;
      const cap = g.measureText("H").actualBoundingBoxAscent / 100;
      return { set, wide, cap, size: Math.min(width / wide, room / (cap + (set.length - 1) * 0.84)) };
    })
    .reduce((a, b) => (b.size > a.size ? b : a));
  const { set, wide, cap, size } = best;
  const box = { w: wide * size, h: (cap + (set.length - 1) * 0.84 + 0.04) * size };
  texture.image.width = Math.ceil(box.w * scale);
  texture.image.height = Math.ceil(box.h * scale);
  g.font = `800 condensed ${size * scale}px ${FONT}`;
  set.forEach((l, i) => g.fillText(l, 0, (cap + i * 0.84 + 0.02) * size * scale));
  texture.dispose(); // its size changed
  texture.needsUpdate = true;
  return box;
}

export async function createWaveFilm(canvas, src, words, { focus, onWord, onReady }) {
  const video = document.createElement("video");
  Object.assign(video, { muted: true, playsInline: true, loop: true, preload: "auto" });
  // held in memory whole, so the loop never waits for the network
  const [blob] = await Promise.all([
    fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`film: ${r.status}`)))),
    document.fonts.load(`800 condensed 100px ${FONT}`),
  ]);
  const url = URL.createObjectURL(blob);
  await new Promise((resolve, reject) => {
    video.onloadeddata = resolve;
    video.onerror = () => reject(new Error("film: cannot be played"));
    video.src = url;
    video.load();
  });
  await video.play(); // refused, on a phone saving power for one: the caller shows the still
  video.pause();

  Object.assign(video, { width: video.videoWidth, height: video.videoHeight }); // three.js sizes the texture by these
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, failIfMajorPerformanceCaveat: true });
  const film = new THREE.Texture(video);
  Object.assign(film, { generateMipmaps: false, minFilter: THREE.LinearFilter });
  const lettering = words.map(() => {
    const t = new THREE.CanvasTexture(document.createElement("canvas"));
    return Object.assign(t, { generateMipmaps: false, minFilter: THREE.LinearFilter });
  });
  const uniforms = {
    uFilm: { value: film },
    uWords: { value: lettering },
    uAt: { value: words.map(() => new THREE.Vector4()) },
    uCrop: { value: new THREE.Vector4() },
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: FULLSCREEN, fragmentShader: FRAGMENT, depthTest: false }));
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);
  const camera = new THREE.Camera();
  const aspect = video.videoWidth / (video.videoHeight * (5 / 7));
  let boxes = [];
  let lap = 0;
  let was = 0;
  let frame = 0;
  let wanted = true;
  let near = false;

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const scale = Math.min(1.5, window.devicePixelRatio);
    renderer.setPixelRatio(scale);
    renderer.setSize(w, h, false);
    const x = Math.min(1, w / h / aspect);
    const y = Math.min(1, aspect / (w / h));
    uniforms.uCrop.value.set((1 - x) * focus, (1 - y) * 0.42, x, y);
    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pad"));
    const room = ((Math.min(...LIP) - uniforms.uCrop.value.y) / y) * h - pad;
    boxes = words.map((lines, i) => ({ ...drawWords(lines, lettering[i], w - pad * 2, room, scale), pad }));
    draw();
  };
  const draw = () => {
    const p = Math.min(1, video.currentTime / video.duration);
    if (p < was - 0.5) onWord((lap += 1) % 2);
    was = p;
    film.needsUpdate = true;
    const { y, w: tall } = uniforms.uCrop.value;
    const { clientWidth: w, clientHeight: h } = canvas;
    const step = p * (LIP.length - 1);
    const i = Math.min(LIP.length - 2, Math.floor(step));
    const lip = ((LIP[i] + (LIP[i + 1] - LIP[i]) * (step - i) - y) / tall) * h;
    const sunk = place(p, lap);
    boxes.forEach((b, k) => {
      const top = lip - b.h * 0.9 + sunk[k] * b.h * 1.7; // standing, their feet are already in the water
      uniforms.uAt.value[k].set(sunk[k] === 1 ? 2 : b.pad / w, top / h, b.w / w, b.h / h);
    });
    renderer.render(scene, camera);
  };
  const tick = () => {
    frame = requestAnimationFrame(tick);
    draw();
  };
  const go = () => {
    cancelAnimationFrame(frame);
    if (!near || !wanted) return video.pause();
    video.play().catch(() => {});
    frame = requestAnimationFrame(tick);
    return undefined;
  };

  const sizes = new ResizeObserver(size);
  sizes.observe(canvas);
  size();
  await renderer.compileAsync(scene, camera);
  draw();
  onReady();
  const views = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      go();
    },
    { threshold: 0.2 }
  );
  views.observe(canvas);
  return {
    play(on) {
      wanted = on;
      go();
    },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
      [film, ...lettering, quad.geometry, quad.material, renderer].forEach((x) => x.dispose());
    },
  };
}
