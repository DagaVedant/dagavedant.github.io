import { useSyncExternalStore } from "react";
import {
  certifications,
  contactLinks,
  hobbies,
  leadership,
  recognitions,
  techCategories,
} from "@/data/portfolio-data";
import { featured, others } from "./featured";
import Exploded, { MODELS } from "./Exploded";
import HeroReveal from "./HeroReveal.jsx";
import HeroSea from "./HeroSea.jsx";
import { explodeThenOpen } from "./codeBurst";
import Wave from "./Wave";
import { LOGOS } from "./logos";
import emblem from "./assets/4h-emblem.webp";
import expo from "./assets/awards/expo.webp";
import hack from "./assets/awards/hack.webp";
import medalAi from "./assets/awards/medal-ai.webp";
import medalExpo from "./assets/awards/medal-expo.webp";
import medalTsa from "./assets/awards/medal-tsa.webp";
import mun from "./assets/awards/mun.webp";
import njit from "./assets/awards/njit.webp";
import tower from "./assets/awards/tower.webp";
import tsa from "./assets/awards/tsa.webp";
import vex from "./assets/awards/vex.webp";
import airpods from "./assets/hobbies/airpods.webp";
import board from "./assets/hobbies/board.webp";
import book from "./assets/hobbies/book.webp";
import boots from "./assets/hobbies/boots.webp";
import racket from "./assets/hobbies/racket.webp";
import xbox from "./assets/hobbies/xbox.webp";
import medal from "./assets/models/medal.webp";
import pi from "./assets/pi.webp";
import cutout from "./assets/vedant-cut.webp";

// Each hobby's cut-out: its size, tilt and the corner it drifts in from.
const CUTOUTS = {
  Tinkering: { src: board, size: [760, 721], r: -6, from: [-70, -60] },
  Tennis: { src: racket, size: [889, 1000], r: 0, from: [70, -70] },
  Gaming: { src: xbox, size: [410, 800], r: 3, from: [70, -50] },
  Reading: { src: book, size: [454, 709], r: -4, from: [-70, 50] },
  Outdoors: { src: boots, size: [859, 900], r: -3, from: [-70, 60] },
  Music: { src: airpods, size: [786, 840], r: -5, from: [70, 60] },
};

// The phone number stays off this page.
const contacts = contactLinks.filter((c) => !c.href.startsWith("tel:"));
const [topAward, ...rest] = recognitions;
// titles read "result: event"
const awards = rest.filter((a) => !a.tookPart && !a.minor).map((a) => {
  const [result, event = a.description] = a.title.split(": ");
  return { result, event, year: a.year };
});
// Awards as posters, in order: a photo of the place or the winning build, and a medal where there was one to win.
const PRINTS = {
  "TSA TEAMS Nationals": { src: tsa, medal: medalTsa, where: "National Harbor, Maryland" },
  HackJPS: { src: hack, medal: medalAi, project: "PulseFlow AI", where: "And in 2025 for VeggieBuddy" },
  "Edison Academy Tech Expo": { src: expo, medal: medalExpo, project: <>Garden<wbr />Buddy</>, where: "Edison, New Jersey" },
  MakeNJIT: { src: njit, where: "Newark, New Jersey" },
  "ILMUNC and SOCHUM at PMUNC": { src: mun, where: "Run by students at Penn and Princeton" },
  "VEX IQ World Championship": { src: vex, where: "Dallas, Texas" },
};
const prints = Object.entries(PRINTS).map(([event, print]) => ({ ...awards.find((a) => a.event === event), ...print }));
const teaching = leadership.filter((l) => l.org.includes("4-H"));
const teams = leadership.filter((l) => !l.org.includes("4-H"));

function Roles({ items }) {
  return (
    <ul className="rows">
      {items.map((l) => (
        <li key={l.org + l.role}>
          <h3>{l.role}</h3>
          <p className="meta">{l.org}{l.period && <>, <span>{l.period.replace(/^(.+) - Present$/, "since $1")}</span></>}</p>
          {l.details && <p>{l.details}</p>}
        </li>
      ))}
    </ul>
  );
}

// A turned phone needs the other cut of each film; the keys below start them fresh.
const upright = window.matchMedia("(max-aspect-ratio: 4/5)");
const onTurn = (tell) => {
  upright.addEventListener("change", tell);
  return () => upright.removeEventListener("change", tell);
};

export default function Poster() {
  const tall = useSyncExternalStore(onTurn, () => upright.matches);
  return (
    <>
      <header className="hero">
        <nav aria-label="Contact">
          <span className="name">Vedant Daga</span>
          <div>
            {contacts.map((c) => (
              <a key={c.label} href={c.href}>{c.label}</a>
            ))}
          </div>
        </nav>
        <HeroSea key={`sea ${tall}`} tall={tall} />
        <h1 aria-label="Vedant Daga">
          <svg viewBox="0 0 1000 290" aria-hidden="true">
            <text x="0" y="284" textLength="1000" lengthAdjust="spacingAndGlyphs">VEDANT</text>
          </svg>
        </h1>
        <img className="photo" src={cutout} alt="Vedant smiling in blue sunglasses" width="1254" height="1254" />
        <HeroReveal />
        <div className="band" />
        <div className="copy">
          <p className="phone-win"><img src={medal} alt="" width="225" height="412" />1st in the nation, 4-H AI in Agriculture Challenge</p>
          <p className="headline">Sophomore building things that win hackathons.</p>
          <div className="actions">
            <a className="button" href="#work">See the work</a>
          </div>
        </div>
        <ul className="wins">
          <li><img src={medal} alt="" width="225" height="412" /><b>1st in the nation</b>4-H AI in Agriculture Challenge, 2026</li>
        </ul>
      </header>

      <main>
        <section className="work" id="work" aria-labelledby="work-h">
          <h2 id="work-h">Projects</h2>
          <ul>
            {featured.map((f) => (
              <li key={f.title}>
                <a href={f.href} onClick={explodeThenOpen} draggable="false">
                  <div>
                    <h3>{f.title}</h3>
                    <p className="meta">{f.meta}</p>
                    <p>{f.blurb}</p>
                  </div>
                  {f.model ? <Exploded model={MODELS[f.model]} /> : <img src={f.image} alt={f.alt} width={f.size[0]} height={f.size[1]} loading="lazy" draggable="false" />}
                </a>
              </li>
            ))}
          </ul>
          <h3 className="sub">Also built</h3>
          <ul className="others">
            {others.map((p) => (
              <li key={p.title}><a href={p.github}>{p.title}</a></li>
            ))}
          </ul>
        </section>

        <Wave key={`wave ${tall}`} tall={tall} />

        <section className="awards" id="awards" aria-labelledby="awards-h">
          <h2 id="awards-h">Awards</h2>
          <div className="top">
            <img className="print" src={tower} alt="The hydroponic tower HydroLeaf watches over" width="1000" height="1240" loading="lazy" />
            <Exploded model={MODELS.medal} />
            <div>
              <p className="big">HydroLeaf</p>
              <p className="meta">4-H AI in Agriculture Challenge, {topAward.year}</p>
              <p>{topAward.description}</p>
            </div>
          </div>
          <ul className="prints">
            {prints.map((a) => (
              <li key={a.event}>
                <div className="print"><img src={a.src} alt="" loading="lazy" /></div>
                <div className={a.medal ? "panel won" : "panel"}>
                  {a.medal && <img src={a.medal} alt="" width="400" height="760" loading="lazy" />}
                  <h3>{a.project ?? a.result}</h3>
                  <p>{a.project && <>{a.result}, </>}{a.event}, {a.year.split(", ").at(-1)}</p>
                  <small>{a.where}</small>
                </div>
              </li>
            ))}
          </ul>
          <ul className="results">
            {awards.filter((a) => !PRINTS[a.event]).map((a) => (
              <li key={a.result + a.event}>
                <h3>{a.result}</h3>
                <p>{a.event}</p>
                <span>{a.year}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="teaching" id="teaching" aria-labelledby="teaching-h">
          <div className="intro">
            <div>
              <h2 id="teaching-h">Teaching and 4-H</h2>
              <p className="big">600+ volunteer hours</p>
            </div>
            <img src={emblem} alt="4-H emblem" width="720" height="733" loading="lazy" />
          </div>
          <div className="cols">
            <div>
              <h3 className="sub">4-H</h3>
              <Roles items={teaching} />
            </div>
            <div>
              <h3 className="sub">Robotics and clubs</h3>
              <Roles items={teams} />
            </div>
          </div>
        </section>

        <section className="skills" id="skills" aria-labelledby="skills-h">
          <div className="intro">
            <h2 id="skills-h">Skills</h2>
            <img src={pi} alt="Raspberry Pi 5" width="760" height="579" loading="lazy" />
          </div>
          <dl>
            {techCategories.filter((t) => !t.dashed).map((t) => (
              <div key={t.category}>
                <dt>{t.category}</dt>
                <dd>
                  {t.items.map((name) => (
                    <span key={name}>
                      {LOGOS[name] && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOGOS[name]} /></svg>}
                      {name}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
            <div>
              <dt>Certificates</dt>
              <dd>{certifications.map((c) => <span key={c.title}>{c.title}</span>)}</dd>
            </div>
          </dl>
          <a className="button" href="/resume.pdf">Download resume</a>
        </section>

        <section className="hobbies" id="hobbies" aria-labelledby="hobbies-h">
          <h2 id="hobbies-h">Tennis, trails and sci-fi</h2>
          <ul>
            {hobbies.map((h) => {
              const cut = CUTOUTS[h.label];
              return (
              <li key={h.label}>
                {cut && (
                  <img
                    src={cut.src}
                    alt=""
                    width={cut.size[0]}
                    height={cut.size[1]}
                    loading="lazy"
                    style={{ "--r": `${cut.r}deg`, "--fx": `${cut.from[0]}vw`, "--fy": `${cut.from[1]}vh` }}
                  />
                )}
                <h3>{h.label}</h3>
                <p>{h.description}</p>
              </li>
              );
            })}
          </ul>
          <p className="credit">The circuit board is from my SmartBin. The book cover is an original design, not the publisher's.</p>
        </section>
      </main>

      <footer id="contact">
        <h2>Talk hardware with me</h2>
        <ul>
          {contacts.map((c) => (
            <li key={c.label}>
              <a href={c.href}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOGOS[c.label]} /></svg>
                {c.label}
              </a>
            </li>
          ))}
        </ul>
        <a className="link" href="/ide/">Open in editor</a>
        <p className="credit">
          Photos, cropped, cut out or combined with event logos:{" "}
          <a href="https://commons.wikimedia.org/wiki/File:New_Jersey_Institute_of_Technology_(NJIT)_(55183932558).jpg">NJIT</a> by Ajay Suresh and{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Xbox_Series_X_mit_Controller_(transparent_background).png">Xbox</a> by Der. Bellemer (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>),{" "}
          <a href="https://commons.wikimedia.org/wiki/File:Tennis_racket.jpg">racket</a> by Timothy Takemoto and{" "}
          <a href="https://commons.wikimedia.org/wiki/File:23551-raspberry-pi-5.jpg">Raspberry Pi</a> by SparkFun (<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>). <a href="https://commons.wikimedia.org/wiki/File:Capital_Wheel_at_National_Harbor,_Maryland,_USA.jpg">Capital Wheel</a> by MamaGeek and <a href="https://commons.wikimedia.org/wiki/File:Alt-Berg_Defenders_8528.jpg">boots</a> by Ashley Pomeroy, cut-outs shared under the same license (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>). The rest are public domain or free stock. Logos belong to their organizations.
        </p>
      </footer>
    </>
  );
}
