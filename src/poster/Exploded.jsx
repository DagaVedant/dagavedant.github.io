import { useEffect, useRef, useState } from "react";
import { burst, wantsMotion } from "./codeBurst";
import clockModel from "./assets/models/clock.glb?url";
import clockStill from "./assets/models/clock.webp";
import heliosModel from "./assets/models/helios.glb?url";
import heliosStill from "./assets/models/helios.webp";
import medalModel from "./assets/models/medal.glb?url";
import medalStill from "./assets/models/medal.webp";
import padModel from "./assets/models/pad.glb?url";
import padStill from "./assets/models/pad.webp";
import smartbinModel from "./assets/models/smartbin.glb?url";
import smartbinStill from "./assets/models/smartbin.webp";

// move is how far a part travels when it comes apart, in meters, y up; n is the order parts let go in.
export const MODELS = {
  smartbin: {
    url: smartbinModel,
    still: smartbinStill,
    alt: "SmartBin's tipping mechanism taken apart: pan, servo, bearing, cradle, load cell and rail",
    yaw: 0.95,
    pitch: 0.42,
    parts: {
      p_pan: { move: [0, 0.1, 0], n: 0 },
      p_bearing: { move: [0, 0.045, 0.01], n: 1 },
      p_servo: { move: [0, 0.012, 0.045], n: 1 },
      p_horn: { move: [0, 0.05, 0.02], n: 1 },
      "p_Washer_washer-m4": { move: [0, -0.016, 0], n: 2 },
      p_cell: { move: [0, -0.035, 0], n: 2 },
      "p_Washer_washer-m5": { move: [0, -0.052, 0], n: 3 },
      p_rail: { move: [0, -0.075, 0], n: 3 },
    },
    labels: [
      ["Pan", "p_pan", "right"],
      ["Servo", "p_servo", "right"],
      ["Bearing", "p_bearing", "left"],
      ["Cradle", "p_cradle", "left"],
      ["Load cell", "p_cell", "right"],
      ["2020 rail", "p_rail", "left"],
    ],
  },
  helios: {
    url: heliosModel,
    still: heliosStill,
    alt: "Helios solar tracker taken apart: solar panel, light-sensor fins, tray, turntable, servos and base",
    yaw: -0.6,
    pitch: 0.36,
    parts: {
      servo_pan: { move: [0, 0.042, 0], n: 3 },
      lid: { move: [0, 0.085, 0], n: 3 },
      horn_pan: { move: [0, 0.105, 0], n: 2 },
      turntable: { move: [0, 0.12, 0], n: 2 },
      servo_tilt: { move: [-0.045, 0.12, 0], n: 2 },
      horn_tilt: { move: [-0.03, 0.145, 0], n: 1 },
      pin: { move: [0.05, 0.12, 0], n: 1 },
      tray: { move: [0, 0.18, 0], n: 1 },
      fin: { move: [0, 0.205, 0], n: 0 },
      panel: { move: [0, 0.27, 0], n: 0 },
    },
    labels: [
      ["Solar panel", "panel", "right"],
      ["Sensor fin", "fin0", "left"],
      ["Tray", "tray", "right"],
      ["Tilt servo", "servo_tilt", "left"],
      ["Pivot pin", "pin", "right"],
      ["Turntable", "turntable", "right"],
      ["Pan servo", "servo_pan", "left"],
      ["Base", "base", "right"],
    ],
  },
  clock: {
    url: clockModel,
    still: clockStill,
    alt: "The alarm clock taken apart: keycaps, top plate, switches, circuit board, ESP32-C3, screen and case",
    yaw: 0.62,
    pitch: 0.4,
    parts: {
      p_cap: { move: [0, 0.112, 0], n: 0 },
      p_top: { move: [0, 0.094, 0], n: 1 },
      p_switch: { move: [0, 0.07, 0], n: 2 },
      p_buzzer: { move: [0, 0.07, 0], n: 2 },
      p_board: { move: [0, 0.05, 0], n: 3 },
      p_diode: { move: [0, 0.05, 0], n: 3 },
      p_header: { move: [0, 0.05, 0], n: 3 },
      p_xiao: { move: [-0.05, 0.034, 0], n: 3 },
      p_screen: { move: [0, 0.004, 0.05], n: 3 },
    },
    labels: [
      ["Keycaps", "p_cap", "left"],
      ["Top plate", "p_top", "right"],
      ["Switches", "p_switch", "left"],
      ["Circuit board", "p_board", "right"],
      ["ESP32-C3", "p_xiao", "left"],
      ["Screen", "p_screen", "right"],
      ["Case", "p_bottom", "left"],
    ],
  },
  pad: {
    url: padModel,
    still: padStill,
    alt: "MiniPad taken apart: keycaps, knob, switch plate, switches, screen, circuit board and tray",
    yaw: 0.6,
    pitch: 0.48,
    parts: {
      p_knob: { move: [0, 0.088, 0], n: 0 },
      p_cap: { move: [0, 0.084, 0], n: 0 },
      p_plate: { move: [0, 0.066, 0], n: 1 },
      p_switch: { move: [0, 0.044, 0], n: 2 },
      p_encoder: { move: [0, 0.044, 0], n: 2 },
      p_oled: { move: [0, 0.044, 0], n: 2 },
      p_board: { move: [0, 0.024, 0], n: 3 },
      p_led: { move: [0, 0.024, 0], n: 3 },
      p_diode: { move: [0, 0.024, 0], n: 3 },
    },
    labels: [
      ["Keycaps", "p_cap", "left"],
      ["Knob", "p_knob", "right"],
      ["Switch plate", "p_plate", "right"],
      ["Screen", "p_oled", "left"],
      ["Circuit board", "p_board", "right"],
      ["Tray", "p_bottom", "right"],
    ],
  },
  medal: {
    url: medalModel,
    still: medalStill,
    alt: "Gold medal: 1st, AI in Agriculture, National 4-H 2026",
    yaw: 0,
    pitch: 0.04,
    follow: 3,
    shine: 1.7,
    parts: {},
    labels: [],
  },
};

export default function Exploded({ model }) {
  const { still, alt, labels } = model;
  const canvas = useRef(null);
  const names = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    const motion = wantsMotion();
    let view = null;
    let gone = false;
    let gather = null;
    if (motion) el.style.opacity = "0";
    const views = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        views.disconnect();
        import("./modelView.js")
          .then(({ createModelView }) => (gone ? null : createModelView(el, [...names.current.children], model, !motion)))
          .then((made) => {
            if (gone) return made?.dispose();
            view = made;
            el.snapshot = made.snapshot;
            setReady(true);
            if (!motion) return undefined;
            // the letters gather into the finished thing, and only then does it come apart
            view.pause(true);
            gather = new IntersectionObserver(
              ([seen]) => {
                if (!seen.isIntersecting) return;
                gather.disconnect();
                burst(el, { out: false, duration: 1300, picture: view.snapshot() }).then(() => view?.pause(false));
              },
              { threshold: 0.35 }
            );
            return gather.observe(el);
          })
          .catch(() => setFailed(true)); // no WebGL: a still picture instead
      },
      { rootMargin: "1200px" }
    );
    views.observe(el);
    return () => {
      gone = true;
      views.disconnect();
      gather?.disconnect();
      view?.dispose();
      view = null;
    };
  }, [model]);

  return (
    <figure className={ready ? "exploded ready" : failed ? "exploded failed" : "exploded"} role="img" aria-label={alt}>
      <img src={still} alt="" width="747" height="609" loading="lazy" />
      <canvas ref={canvas} />
      <div ref={names}>
        {labels.map(([name, part, side]) => (
          <span key={name} data-part={part} data-side={side}>{name}</span>
        ))}
      </div>
    </figure>
  );
}
