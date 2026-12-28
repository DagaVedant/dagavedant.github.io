import { useEffect, useRef, useState } from "react";
import { wantsMotion } from "./codeBurst";
import sea from "./assets/sea-wide.webp";

// A still photo first; the moving water fades in over it once the page has settled.
export default function HeroSea() {
  const canvas = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!wantsMotion()) return undefined;
    let water = null;
    let gone = false;
    const wake = setTimeout(() => {
      import("./heroWater")
        .then(({ createHeroSea }) => {
          if (gone) return;
          water = createHeroSea(canvas.current, canvas.current.closest(".hero"));
          setLive(true);
        })
        .catch(() => {}); // no WebGL: the photo stays
    }, 300);
    return () => {
      gone = true;
      clearTimeout(wake);
      water?.dispose();
    };
  }, []);
  return (
    <>
      <img className="sea" src={sea} alt="" width="2200" height="1254" />
      <canvas ref={canvas} className={live ? "sea live" : "sea"} aria-hidden="true" />
    </>
  );
}
