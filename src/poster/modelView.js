// A 3D model that turns when you drag it. A CAD assembly also comes apart as you scroll.
// follow is how far scrolling turns it; shine is how bright its reflections are.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const smooth = THREE.MathUtils.smoothstep;

function solarCells() {
  const canvas = document.createElement("canvas");
  canvas.width = 712;
  canvas.height = 568;
  const g = canvas.getContext("2d");
  g.fillStyle = "#c9d6dc";
  g.fillRect(0, 0, 712, 568);
  for (let x = 0; x < 9; x += 1)
    for (let y = 0; y < 4; y += 1) {
      g.fillStyle = "#12305a";
      g.fillRect(14 + x * 76.4, 14 + y * 135.5, 72, 131);
      g.fillStyle = "rgb(201 214 220 / 0.5)";
      g.fillRect(14 + x * 76.4 + 35, 14 + y * 135.5, 2, 131);
    }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.176, 0.14), new THREE.MeshPhysicalMaterial({ map: texture, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 }));
  face.rotation.x = -Math.PI / 2;
  return face;
}

export async function createModelView(canvas, labels, { url, parts, yaw, pitch, follow = 0.7, shine = 0.55 }, still) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let gltf;
  try {
    gltf = await new GLTFLoader().loadAsync(url);
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = room.texture;
  scene.environmentIntensity = shine;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 10);
  const turntable = new THREE.Group();
  const model = gltf.scene;
  turntable.add(model);
  scene.add(turntable);

  const pieces = model.children.map((object) => {
    const [, part] = Object.entries(parts).find(([name]) => object.name.startsWith(name)) ?? [];
    return { object, home: object.position.clone(), move: new THREE.Vector3(...(part?.move ?? [0, 0, 0])), n: part?.n ?? 0 };
  });
  const panel = pieces.find((p) => p.object.name === "panel");
  if (panel) {
    const cells = solarCells();
    cells.scale.set(1 / panel.object.scale.x, 1 / panel.object.scale.y, 1);
    panel.cells = cells;
    model.add(cells);
  }
  const top = panel ? new THREE.Box3().setFromObject(panel.object).max.y + 0.0003 : 0;
  if (panel) panel.cells.scale.set(1, 1, 1);
  model.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });

  const pose = (amount) => {
    for (const p of pieces) p.object.position.copy(p.home).addScaledVector(p.move, smooth(amount * 1.4 - p.n * 0.1, 0, 1));
    if (panel) panel.cells.position.set(0, top + panel.object.position.y - panel.home.y, 0);
  };
  const boundsAt = (amount) => {
    pose(amount);
    model.updateMatrixWorld(true);
    return new THREE.Box3().setFromObject(model);
  };
  const together = boundsAt(0).getCenter(new THREE.Vector3());
  const spread = boundsAt(1);
  const apart = spread.getCenter(new THREE.Vector3());
  const half = spread.getSize(new THREE.Vector3()).multiplyScalar(0.5);

  const sun = new THREE.DirectionalLight("#fff6e8", 2.4);
  sun.position.set(0.5, 1.1, 0.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -0.35, right: 0.35, top: 0.35, bottom: -0.35, near: 0.1, far: 3 });
  sun.shadow.normalBias = 0.0015;
  scene.add(sun);

  let shown = still ? 1 : 0;
  let turn = 0;
  let tilt = 0;
  let spin = 0;
  let held = null;
  let free = 0; // seconds since it was let go
  let time = 0;
  let frame = 0;
  let last = 0;
  let distance = 1;
  let paused = false;
  let seen = null; // where on the screen it was, smoothed
  let moved = 0;

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // as close as it can come with every corner, and the names beside it, still in the picture
    const lens = Math.tan((camera.fov * Math.PI) / 360);
    const names = labels.length ? Math.max(...labels.map((l) => l.offsetWidth)) + 12 : 0;
    const across = lens * camera.aspect * Math.max(0.4, 1 - (names * (w < 560 ? 1.4 : 1.1)) / w);
    distance = 0;
    for (const swing of [-0.15, 0.15])
      for (let i = 0; i < 8; i += 1) {
        const [x, y, z] = [i & 1 ? half.x : -half.x, i & 2 ? half.y : -half.y, i & 4 ? half.z : -half.z];
        const a = yaw + swing;
        const deep = z * Math.cos(a) - x * Math.sin(a);
        const near = deep * Math.cos(pitch) + y * Math.sin(pitch);
        distance = Math.max(distance, near + Math.abs(y * Math.cos(pitch) - deep * Math.sin(pitch)) / lens, near + Math.abs(x * Math.cos(a) + z * Math.sin(a)) / across);
      }
    distance *= 1.02;
    camera.updateProjectionMatrix();
    draw(0);
  };

  const corner = new THREE.Vector3();
  const box = new THREE.Box3();
  function placeLabels(amount) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const facing = smooth(Math.cos(turn), 0.75, 0.95); // turned away, the names would land on the wrong parts
    for (const label of labels) {
      const left = label.dataset.side === "left";
      let side = left ? Infinity : -Infinity;
      const spots = [];
      for (const { object: mesh } of pieces) {
        if (!mesh.name.startsWith(label.dataset.part)) continue;
        box.copy(mesh.geometry.boundingBox ?? (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox));
        for (let i = 0; i < 8; i += 1) {
          corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(mesh.matrixWorld).project(camera);
          side = left ? Math.min(side, corner.x) : Math.max(side, corner.x);
          spots.push(corner.x, corner.y);
        }
      }
      if (!spots.length) continue;
      // level with the middle of the edge it stands beside
      let y = 0;
      let near = 0;
      for (let i = 0; i < spots.length; i += 2)
        if (Math.abs(spots[i] - side) < 0.04) {
          y += spots[i + 1];
          near += 1;
        }
      y /= near;
      const wide = label.offsetWidth;
      const x = ((side + 1) / 2) * w + (left ? -wide - 12 : 12);
      label.style.transform = `translate(${THREE.MathUtils.clamp(x, 0, w - wide).toFixed(1)}px, ${(((1 - y) / 2) * h).toFixed(1)}px) translateY(-50%)`;
      label.style.opacity = (smooth(amount, 0.75, 0.95) * facing).toFixed(2);
    }
  }

  function draw(dt) {
    if (paused) return;
    time += dt;
    const rect = canvas.getBoundingClientRect();
    const middle = (rect.top + rect.height / 2) / window.innerHeight;
    seen = seen === null || !dt ? middle : seen + (middle - seen) * Math.min(1, dt * 8);
    // fitted together as it arrives, apart while you read it, back together as it leaves
    const wanted = still ? 1 : smooth(1.02 - middle, 0.1, 0.42) * smooth(middle, -0.12, 0.16);
    shown += (wanted - shown) * (dt ? Math.min(1, dt * 5) : 1);
    if (!held) {
      turn += spin * dt;
      spin *= Math.max(0, 1 - dt * 3);
      free += dt;
      // left alone, it turns back to the angle where every part can be read
      if (free > 1.8) {
        turn -= (turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI) * Math.min(1, dt * 2.5);
        tilt -= tilt * Math.min(1, dt * 2.5);
      }
    }
    pose(shown);
    turntable.rotation.y = yaw + turn + (still ? 0 : (seen - 0.5) * follow + Math.sin(time * 0.5) * 0.06);
    corner.lerpVectors(together, apart, shown);
    model.position.copy(corner).negate();
    const up = THREE.MathUtils.clamp(pitch + tilt, -0.2, 1.3);
    camera.position.set(0, Math.sin(up) * distance, Math.cos(up) * distance);
    camera.lookAt(0, 0, 0);
    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    placeLabels(shown);
    renderer.render(scene, camera);
  }
  const tick = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    draw(dt);
    frame = requestAnimationFrame(tick);
  };

  const grab = (e) => {
    held = { x: e.clientX, y: e.clientY };
    moved = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const drag = (e) => {
    if (!held) return;
    moved += Math.abs(e.clientX - held.x) + Math.abs(e.clientY - held.y);
    const dx = (e.clientX - held.x) * 0.009;
    turn += dx;
    spin = dx * 40;
    if (e.pointerType === "mouse") tilt = THREE.MathUtils.clamp(tilt + (e.clientY - held.y) * 0.006, -0.7, 0.9);
    held = { x: e.clientX, y: e.clientY };
    if (still) draw(0);
  };
  const drop = () => {
    held = null;
    free = 0;
    if (still) spin = 0;
  };
  // turning it is not a click on the link around it
  const click = (e) => {
    if (moved < 6) return;
    e.preventDefault();
    e.stopPropagation();
  };
  canvas.addEventListener("click", click);
  canvas.addEventListener("pointerdown", grab);
  canvas.addEventListener("pointermove", drag);
  canvas.addEventListener("pointerup", drop);
  canvas.addEventListener("pointercancel", drop);

  const sizes = new ResizeObserver(size);
  sizes.observe(canvas);
  await renderer.compileAsync(scene, camera);
  size();
  const views = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick);
  });
  views.observe(canvas);

  const dispose = () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener("click", click);
    sizes.disconnect();
    views.disconnect();
    canvas.removeEventListener("pointerdown", grab);
    canvas.removeEventListener("pointermove", drag);
    canvas.removeEventListener("pointerup", drop);
    canvas.removeEventListener("pointercancel", drop);
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.dispose();
      o.material.map?.dispose();
      o.material.dispose();
    });
    room.dispose();
    renderer.dispose();
  };
  return {
    dispose,
    pause: (on) => (paused = on),
    // what it looks like right now, as a picture
    snapshot() {
      renderer.render(scene, camera);
      const copy = document.createElement("canvas");
      copy.width = canvas.width / 2;
      copy.height = canvas.height / 2;
      copy.getContext("2d").drawImage(canvas, 0, 0, copy.width, copy.height);
      return copy;
    },
  };
}
