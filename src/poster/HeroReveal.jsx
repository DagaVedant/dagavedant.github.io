import { useEffect, useRef } from "react";
import { wantsMotion } from "./codeBurst";

// Loads after the entrance has played; without motion or WebGL the photo simply stays a photo.
export default function HeroReveal() {
  const canvas = useRef(null);
  useEffect(() => {
    if (!wantsMotion()) return undefined;
    let dispose = null;
    let gone = false;
    const wake = setTimeout(() => {
      import("./heroReveal.js")
        .then(({ createReveal }) => (gone ? null : createReveal(canvas.current, canvas.current.closest(".hero"))))
        .then((stop) => (gone ? stop?.() : (dispose = stop)))
        .catch(() => {});
    }, 1400);
    return () => {
      gone = true;
      clearTimeout(wake);
      dispose?.();
    };
  }, []);
  return <canvas ref={canvas} className="reveal" aria-hidden="true" />;
}
