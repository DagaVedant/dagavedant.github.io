import { useEffect, useRef, useState } from "react";
import film from "./assets/wave.mp4";
import still from "./assets/wave.webp";
import filmTall from "./assets/wave-tall.mp4";
import { wantsMotion } from "./codeBurst";

const WINS = [
  { lines: ["1st in the", "nation"], meta: "4-H AI in Agriculture Challenge, 2026" },
  { lines: ["Best AI/ML,", "twice"], meta: "PulseFlow AI at HackJPS 2026, VeggieBuddy at HackJPS 2025" },
];

// A film of a wave that rolls over two awards, one after the other. Without motion or WebGL it is a still with the same words.
export default function Wave({ playing, children }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const player = useRef(null);
  const [plays, setPlays] = useState(() => wantsMotion() && !navigator.connection?.saveData);
  const [ready, setReady] = useState(false);
  const [word, setWord] = useState(0);

  useEffect(() => {
    if (!plays) return undefined;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const tall = window.innerWidth / window.innerHeight < 0.8;
        import("./waveFilm.js")
          .then(({ createWaveFilm }) =>
            createWaveFilm(canvas.current, tall ? filmTall : film, WINS.map((w) => w.lines.map((l) => l.toUpperCase())), {
              focus: tall ? 0.8 : 0.5, // keeps the surfer in the picture on narrow screens
              onWord: setWord,
              onReady: () => !gone && setReady(true),
            })
          )
          .then((m) => (gone ? m.dispose() : (player.current = m)))
          .catch(() => !gone && setPlays(false));
      },
      { rootMargin: "1600px" }
    );
    near.observe(section.current);
    return () => {
      gone = true;
      near.disconnect();
      player.current?.dispose();
      player.current = null;
    };
  }, [plays]);
  useEffect(() => player.current?.play(playing), [playing, ready]);

  return (
    <section ref={section} className={["wave", plays && "plays", ready && plays && "ready"].filter(Boolean).join(" ")} aria-label="Two wins">
      <div className="film">
        <img src={still} alt="" width="1600" height="900" loading="lazy" />
        {plays && <canvas ref={canvas} aria-hidden="true" />}
        <div className="told">
          <ul>
            {WINS.map((w, i) => (
              <li key={w.meta} className={i === word ? "now" : undefined}>
                <h2>{w.lines.join(" ")}</h2>
                <p>{w.meta}</p>
              </li>
            ))}
          </ul>
          <a className="link" href="#awards">See all awards</a>
          {ready && children}
          <small>Film: Luke Cromwell</small>
        </div>
      </div>
    </section>
  );
}
