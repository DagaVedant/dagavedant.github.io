// Water on glass. Small beads cling where they land. Drops that touch flow together, and one that grows heavy enough
// lets go and runs down in fits and starts, wandering a little, leaving beads behind and swallowing those it meets.
// Lengths are in hero heights, y points up. A drop's size is the radius it is drawn with; about two thirds of it shows.

export const MAX = 240;
const REACH = 0.1; // how far drops feel each other
const LIGHT = 0.085; // clings
const HEAVY = 0.135; // runs
const FULL = 0.15; // no drop grows past this

const step01 = (x, from, to) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
// the glass itself: rough in some places, slick in others
const rough = (p) => (0.5 + 0.5 * Math.sin(p * 5.3) * Math.sin(p * 11.7 + 1.3)) ** 2;

export function createDrops() {
  const drops = [];
  const add = (x, y, vx, vy, size) => {
    if (drops.length >= MAX) drops.shift();
    drops.push({ x, y, vx, vy, size, age: 0, seed: Math.random() * 100, run: 0 });
  };
  return {
    drops,
    add,
    step(dt) {
      for (let i = 0; i < drops.length; i += 1) {
        const a = drops[i];
        for (let j = drops.length - 1; j > i; j -= 1) {
          const b = drops[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > REACH * REACH) continue;
          const d = Math.sqrt(d2) || 1e-4;
          const area = a.size * a.size + b.size * b.size;
          if (a.age > 0.18 && b.age > 0.18 && d < (a.size + b.size) * 0.42 && area < FULL * FULL) {
            const share = (b.size * b.size) / area;
            a.x += dx * share;
            a.y += dy * share;
            a.vx += (b.vx - a.vx) * share;
            a.vy += (b.vy - a.vy) * share;
            a.size = Math.sqrt(area);
            drops.splice(j, 1);
            continue;
          }
          // too close pushes apart, a little apart pulls together: that pull is the surface tension
          const rest = (a.size + b.size) * 0.24;
          const force = d < rest ? -22 * (1 - d / rest) : 3.5 * (1 - (d - rest) / (REACH - rest));
          const near = 1 - d / REACH;
          const fx = (dx / d) * force + (b.vx - a.vx) * near * 3;
          const fy = (dy / d) * force + (b.vy - a.vy) * near * 1.5;
          a.vx += fx * dt * 0.5;
          a.vy += fy * dt * 0.5;
          b.vx -= fx * dt * 0.5;
          b.vy -= fy * dt * 0.5;
        }
      }
      for (let i = drops.length - 1; i >= 0; i -= 1) {
        const p = drops[i];
        p.age += dt;
        const loose = step01(p.size, LIGHT, HEAVY) * step01(p.age, 0.1, 0.45);
        const drag = 15 + (1.8 + 13 * rough(p.y * 1.1 + p.x * 7 + p.seed * 0.01) - 15) * loose;
        const slow = Math.exp(-drag * dt);
        p.vy = (p.vy - 2.7 * loose * dt) * slow;
        p.vx = (p.vx + Math.sin(p.y * 23 + p.seed) * p.vy * loose * 2.2 * dt) * slow;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.run += loose * Math.max(0, -p.vy) * dt;
        if (p.run > p.size * 0.7) {
          p.run = -Math.random() * p.size * 0.6;
          const bead = p.size * (0.26 + Math.random() * 0.16);
          p.size = Math.sqrt(p.size * p.size - bead * bead * 0.5);
          add(p.x + (Math.random() - 0.5) * p.size * 0.3, p.y + p.size * 0.6, 0, 0, bead);
        }
        p.size -= dt * (0.007 + 0.03 * step01(p.age, 1.6, 4)); // dries up
        if (p.size < 0.016 || p.y < -0.2) drops.splice(drops.indexOf(p), 1);
      }
    },
  };
}
