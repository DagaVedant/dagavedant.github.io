import { projects } from "@/data/portfolio-data";
import smartbin from "./assets/smartbin.webp";
import gardenbuddy from "./assets/gardenbuddy.webp";
import helios from "./assets/helios.webp";
import pulseflow from "./assets/pulseflow.webp";
import minipad from "./assets/minipad.webp";
import infralert from "./assets/infralert.webp";
import dumpguard from "./assets/dumpguard.webp";

// With a model, the project row shows its real CAD files in 3D instead of the picture.
const FEATURED = [
  {
    title: "SmartBin",
    meta: "ESP32-S3, my own board and lid",
    blurb: "A lid that sorts what you throw away. A camera and a small neural network decide whether an item is recyclable, and the pan tips it into the recycling or trash side.",
    model: "smartbin",
    image: smartbin,
    alt: "Render of the SmartBin lid with its camera arm on a bin",
    size: [900, 1125],
  },
  {
    title: "Helios",
    meta: "HackPHS 2026",
    blurb: "A dual-axis solar tracker on a Raspberry Pi 5. It turns a panel toward the brightest light and streams its readings to a live dashboard.",
    model: "helios",
    image: helios,
    alt: "Helios dashboard showing live panel power and the four light sensors",
    size: [1200, 800],
  },
  {
    title: "PulseFlow AI",
    meta: "Best AI/ML at HackJPS 2026",
    blurb: "A hospital digital twin that simulates patient flow live and predicts where it will jam.",
    image: pulseflow,
    alt: "PulseFlow AI command center screen",
    size: [1135, 587],
  },
  {
    title: "Not Going To Be Late To School",
    meta: "ESP32-C3, my own board and case",
    blurb: "An alarm clock with nine keys. After three snoozes it keeps ringing until you type the right code. The rest of the day it shows the weather, coding hours and world clocks.",
    model: "clock",
  },
  {
    title: "GardenBuddy",
    meta: "Winner, Edison Academy Tech Expo 2026",
    blurb: "A Raspberry Pi that reads a garden's soil, light, heat and humidity every ten seconds. A small neural network judges how the plants are doing, and a local language model says what to do next.",
    image: gardenbuddy,
    alt: "GardenBuddy wired up: a Raspberry Pi on a breadboard with a soil sensor in a pot",
    size: [1200, 1125],
  },
  {
    title: "Infralert",
    meta: "Presidential SI Challenge",
    blurb: "A phone on the dash finds potholes with its camera and motion sensors. A spot goes on the town map only when more than one driver's phone agrees.",
    image: infralert,
    alt: "Infralert welcome screen on a phone",
    size: [352, 736],
  },
  {
    title: "MiniPad",
    meta: "My own board and case, for Hack Club's Hackpad",
    blurb: "A 3x3 macropad with a rotary encoder, a light under every key and a small screen.",
    model: "pad",
    image: minipad,
    alt: "Render of the MiniPad macropad",
    size: [900, 681],
  },
  {
    title: "DumpGuard NJ",
    meta: "Congressional App Challenge 2026, team of three",
    blurb: "Recycling rules, pickup days and reporting for New Jersey's 6th district, in English and Spanish.",
    image: dumpguard,
    alt: "DumpGuard home page",
    size: [1200, 800],
  },
];

export const featured = FEATURED.map((f) => ({
  ...f,
  href: projects.find((p) => p.title === f.title).github,
}));

export const others = projects.filter((p) => !FEATURED.some((f) => f.title === p.title));
