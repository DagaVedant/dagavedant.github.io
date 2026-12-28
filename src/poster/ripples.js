// A small water simulation on the GPU: touch the surface and rings spread, collide and fade.
// Red is the height now, green the height a step ago, blue is foam left behind.
import * as THREE from "three";

const DROPS = 4;

export const FULLSCREEN = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const STEP = /* glsl */ `
  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform vec2 uShift;
  uniform vec2 uAspect;
  uniform float uDamping;
  uniform vec4 uDrops[${DROPS}];
  uniform float uFoam[${DROPS}];
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv - uShift;
    vec4 was = texture2D(uPrev, uv);
    float around = texture2D(uPrev, uv + vec2(uTexel.x, 0.0)).r + texture2D(uPrev, uv - vec2(uTexel.x, 0.0)).r
      + texture2D(uPrev, uv + vec2(0.0, uTexel.y)).r + texture2D(uPrev, uv - vec2(0.0, uTexel.y)).r;
    float height = (around * 0.5 - was.g) * uDamping;
    float foam = was.b * 0.982;
    for (int i = 0; i < ${DROPS}; i++) {
      vec2 d = (vUv - uDrops[i].xy) * uAspect;
      float q = dot(d, d) / (uDrops[i].z * uDrops[i].z);
      float near = exp(-q);
      height += near * (1.0 - q) * uDrops[i].w; // pushes down exactly as much water as it lifts
      foam += near * uFoam[i];
    }
    vec2 edge = smoothstep(vec2(0.0), vec2(0.06), vUv) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - vUv);
    gl_FragColor = vec4(clamp(height, -1.0, 1.0) * edge.x * edge.y, was.r * edge.x * edge.y, min(foam, 1.0), 1.0);
  }
`;

export function createRipples(renderer, width, height, damping = 0.986) {
  const options = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  let read = new THREE.WebGLRenderTarget(width, height, options);
  let write = read.clone();
  const drops = Array.from({ length: DROPS }, () => new THREE.Vector4(0, 0, 1, 0));
  const foam = new Array(DROPS).fill(0);
  const uniforms = {
    uPrev: { value: null },
    uTexel: { value: new THREE.Vector2(1 / width, 1 / height) },
    uShift: { value: new THREE.Vector2() },
    uAspect: { value: new THREE.Vector2(1, height / width) },
    uDamping: { value: damping },
    uDrops: { value: drops },
    uFoam: { value: foam },
  };
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms, vertexShader: FULLSCREEN, fragmentShader: STEP, depthTest: false, depthWrite: false })
  );
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);
  const camera = new THREE.Camera();

  return {
    get texture() {
      return read.texture;
    },
    // touches: up to four { u, v, radius, push, foam }; shift moves the whole surface, in UV units
    step(touches, shiftU = 0, shiftV = 0) {
      drops.forEach((drop, i) => {
        const t = touches[i];
        drop.set(t?.u ?? 0, t?.v ?? 0, t?.radius ?? 1, t?.push ?? 0);
        foam[i] = t?.foam ?? 0;
      });
      uniforms.uShift.value.set(shiftU, shiftV);
      uniforms.uPrev.value = read.texture;
      renderer.setRenderTarget(write);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      [read, write] = [write, read];
    },
    dispose() {
      read.dispose();
      write.dispose();
      quad.geometry.dispose();
      quad.material.dispose();
    },
  };
}
