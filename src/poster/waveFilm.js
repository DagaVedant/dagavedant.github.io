// A real wave, played by scrolling (faster scroll, faster film; scrolling back rewinds it): draws the film's sky, then the award words, then the water in front of them.
// The film file holds the picture on top and, below it, a mask (white is water) for the band the skyline moves in.
import * as THREE from "three";
import { FULLSCREEN } from "./fullscreen.js";

const FPS = 25;
const LIP = [0.51, 0.484, 0.472, 0.476, 0.468, 0.446, 0.362]; // height of the wave's lip in the picture, evenly through the film
const FONT = '"Bricolage Grotesque", system-ui, sans-serif';

const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x, from, to) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

// What the scene looks like at p, how far you have scrolled through it (0 to 1).
// sunk: how far each set of words is down behind the wave.
export const place = (p) => ({
  film: clamp(p),
  sunk: [ease(p, 0.2, 0.48), 1 - ease(p, 0.5, 0.76)],
  word: p < 0.49 ? 0 : 1,
});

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

export async function createWaveFilm(canvas, section, src, words, { focus, onWord, onReady }) {
  const video = document.createElement("video");
  Object.assign(video, { muted: true, playsInline: true, preload: "auto" });
  // held in memory whole, so jumping around in it never waits for the network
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
  // Safari on phones shows no frames until a video has played once; if it refuses (low power mode) the caller shows the still
  await video.play();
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
  const frames = Math.round(video.duration * FPS);
  let at = 0; // where the film is now; it eases toward where you have scrolled to
  let shown = -1;
  let word = -1;
  let dirty = true;
  let frame = 0;
  let last = 0;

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
    const seen = place(at);
    const { y, w: tall } = uniforms.uCrop.value;
    const { clientWidth: w, clientHeight: h } = canvas;
    const step = seen.film * (LIP.length - 1);
    const i = Math.min(LIP.length - 2, Math.floor(step));
    const lip = ((LIP[i] + (LIP[i + 1] - LIP[i]) * (step - i) - y) / tall) * h;
    boxes.forEach((b, k) => {
      const top = lip - b.h * 0.9 + seen.sunk[k] * b.h * 1.7; // standing, their feet are already in the water
      uniforms.uAt.value[k].set(seen.sunk[k] === 1 ? 2 : b.pad / w, top / h, b.w / w, b.h / h);
    });
    if (seen.word !== word) onWord((word = seen.word));
    renderer.render(scene, camera);
  };
  const fresh = () => {
    film.needsUpdate = true;
    dirty = true;
  };
  // 'seeked' can come before the new picture does; where the browser can say when it has arrived, listen for that
  const onFrame = () => {
    fresh();
    video.requestVideoFrameCallback(onFrame);
  };
  video.requestVideoFrameCallback?.(onFrame);
  video.addEventListener("seeked", fresh);

  // how far you have scrolled through the section; it starts to move when the section is halfway up the window
  const scrolled = () => {
    const { top, height } = section.getBoundingClientRect();
    const h = canvas.clientHeight;
    return clamp((h * 0.5 - top) / (height - h * 0.5));
  };
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    const goal = scrolled();
    const was = at;
    at += (goal - at) * (1 - Math.exp(-dt * 9)); // glides after the scroll, so a mouse wheel's steps do not show
    if (Math.abs(goal - at) < 0.0004) at = goal;
    const want = Math.min(frames - 1, Math.floor(place(at).film * frames));
    if (want !== shown && !video.seeking) {
      shown = want;
      video.currentTime = (want + 0.5) / FPS;
    }
    if (at === was && !dirty) return;
    dirty = false;
    draw();
  };

  const sizes = new ResizeObserver(size);
  sizes.observe(canvas);
  size();
  at = scrolled();
  await renderer.compileAsync(scene, camera);
  draw();
  onReady();
  const views = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    },
    { rootMargin: "200px" }
  );
  views.observe(section);
  return {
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
