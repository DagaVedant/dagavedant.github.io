import { useEffect, useRef, useState } from "react";
import { wantsMotion } from "./codeBurst";
import film from "./assets/sea.mp4";
import filmTall from "./assets/sea-tall.mp4";
import still from "./assets/sea.webp";

// Real surf rolling in behind the name. The still shows first, and stays if motion is unwanted or the film cannot play.
export default function HeroSea({ playing }) {
  const video = useRef(null);
  const [src] = useState(() => (wantsMotion() && !navigator.connection?.saveData ? (window.innerWidth / window.innerHeight < 0.8 ? filmTall : film) : null));
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = video.current;
    if (!el || !playing) return undefined;
    const views = new IntersectionObserver(([entry]) => (entry.isIntersecting ? el.play().catch(() => {}) : el.pause()));
    views.observe(el);
    return () => {
      views.disconnect();
      el.pause();
    };
  }, [playing]);
  return (
    <>
      <img className="sea" src={still} alt="" width="1600" height="900" />
      {src && <video ref={video} className={live ? "sea live" : "sea"} src={src} muted loop playsInline preload="auto" aria-hidden="true" onPlaying={() => setLive(true)} />}
    </>
  );
}
