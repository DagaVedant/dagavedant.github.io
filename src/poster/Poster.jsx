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
import emblem from "./assets/4h-emblem.webp";
import board from "./assets/hobbies/board.webp";
import books from "./assets/hobbies/books.webp";
import boots from "./assets/hobbies/boots.webp";
import controller from "./assets/hobbies/controller.webp";
import headphones from "./assets/hobbies/headphones.webp";
import tennis from "./assets/hobbies/tennis.webp";
import medal from "./assets/models/medal.webp";
import cutout from "./assets/vedant-cut.webp";

// Each hobby's cut-out: its size, tilt and the corner it drifts in from.
const CUTOUTS = {
  Tinkering: { src: board, size: [760, 721], r: -6, from: [-70, -60] },
  Tennis: { src: tennis, size: [269, 269], r: 8, from: [70, -70] },
  Gaming: { src: controller, size: [760, 584], r: 5, from: [70, -50] },
  Reading: { src: books, size: [262, 435], r: 7, from: [-70, 50] },
  Outdoors: { src: boots, size: [616, 554], r: -7, from: [-70, 60] },
  Music: { src: headphones, size: [395, 373], r: 6, from: [70, 60] },
};

// Brand marks from Simple Icons (CC0).
const LOGOS = {
  Email: "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z",
  Devpost: "M6.002 1.61L0 12.004L6.002 22.39h11.996L24 12.004L17.998 1.61zm1.593 4.084h3.947c3.605 0 6.276 1.695 6.276 6.31c0 4.436-3.21 6.302-6.456 6.302H7.595zm2.517 2.449v7.714h1.241c2.646 0 3.862-1.55 3.862-3.861c.009-2.569-1.096-3.853-3.767-3.853z",
  GitHub: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  LinkedIn: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

// The phone number stays off this page.
const contacts = contactLinks.filter((c) => !c.href.startsWith("tel:"));
const [topAward, ...rest] = recognitions;
// titles read "result: event"
const awards = rest.filter((a) => !a.tookPart).map((a) => {
  const [result, event = a.description] = a.title.split(": ");
  return { result, event, year: a.year };
});
const teaching = leadership.filter((l) => l.org.includes("4-H"));
const teams = leadership.filter((l) => !l.org.includes("4-H"));

function Roles({ items }) {
  return (
    <ul className="rows">
      {items.map((l) => (
        <li key={l.org + l.role}>
          <h3>{l.role}</h3>
          {l.org && <p className="meta">{l.org}, <span>{l.period.replace(/^(.+) - Present$/, "since $1")}</span></p>}
          {l.details && <p>{l.details}</p>}
        </li>
      ))}
    </ul>
  );
}

export default function Poster() {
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
        <HeroSea />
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

        <Wave />

        <section className="awards" id="awards" aria-labelledby="awards-h">
          <h2 id="awards-h">Awards</h2>
          <div className="top">
            <Exploded model={MODELS.medal} />
            <p className="big">HydroLeaf</p>
            <p className="meta">4-H AI in Agriculture Challenge, {topAward.year}</p>
            <p>{topAward.description}</p>
          </div>
          <ul className="results">
            {awards.map((a) => (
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
          <h2 id="skills-h">Skills</h2>
          <dl>
            {techCategories.filter((t) => !t.dashed).map((t) => (
              <div key={t.category}>
                <dt>{t.category}</dt>
                <dd>{t.items.join(", ")}</dd>
              </div>
            ))}
            <div>
              <dt>Certificates</dt>
              <dd>{certifications.map((c) => c.title).join(", ")}</dd>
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
          <p className="credit">The circuit board is my own SmartBin board. Other photos: rawpixel and Burst, public domain (CC0).</p>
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
      </footer>
    </>
  );
}
