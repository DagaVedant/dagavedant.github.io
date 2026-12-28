import { useEffect, useRef } from "react";
import { burst, wantsMotion } from "./codeBurst";

// Builds itself out of code the first time it scrolls into view.
export default function ProjectImage({ project }) {
  const ref = useRef(null);
  useEffect(() => {
    const img = ref.current;
    if (!wantsMotion() || img.getBoundingClientRect().top < window.innerHeight) return undefined;
    img.style.opacity = "0";
    const views = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        views.disconnect();
        img.decode().then(() => burst(img, { out: false, duration: 1300 })).catch(() => (img.style.opacity = ""));
      },
      { threshold: 0.35 }
    );
    views.observe(img);
    return () => {
      views.disconnect();
      img.style.opacity = "";
    };
  }, []);
  return <img ref={ref} src={project.image} alt={project.alt} width={project.size[0]} height={project.size[1]} loading="lazy" draggable="false" />;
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
  burst(el, { out: true, duration: 1100, x: inside ? e.clientX : undefined, y: inside ? e.clientY : undefined, picture: model?.snapshot() });
  setTimeout(() => window.location.assign(href), 450);
}
