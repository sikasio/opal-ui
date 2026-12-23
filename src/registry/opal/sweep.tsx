"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

/** Where the wave starts: the last press, a side, the middle, an element, or a point in the window. */
export type SweepOrigin = "pointer" | "center" | "top" | "bottom" | "start" | "end" | Element | { x: number; y: number };

export interface SweepOptions {
  /** Default "pointer". */
  origin?: SweepOrigin;
  /** Up to 8 CSS colours. They flow around the wave. */
  colors?: string[];
  /** Seconds from the wave leaving to its last light. The content has changed well before that. Default 3. */
  duration?: number;
  /** Size of the wave's light in px: a short glow ahead of the front and a long tail behind. Default 90. */
  band?: number;
  /** How many slow bulges the front has. Default 2. */
  waves?: number;
  /** How far the front bulges, in px. 0 is a perfect circle. Default 14. */
  wobble?: number;
  /** How soft the content goes under the front, in px of blur. Default 10. */
  softness?: number;
  /** How much the content swells as the front passes, 0 to 1. Default 0.5. */
  lens?: number;
  /** Light on the crest of the wave, 0 to 1. Default 0.6. */
  shine?: number;
  /** Colour the wave leaves on the edges as it goes, 0 to 1. Default 0.7. */
  edge?: number;
  /** How hard the old content is pulled in towards the start before the wave breaks out, 0 to 1. Default 0. */
  gravity?: number;
  /** Tiny specks that dart in to the start, then drift out with the wave. Default 0. */
  particles?: number;
  /** Seconds the pull lasts, when there is gravity or particles. Default 0.9. */
  gather?: number;
}

export interface SweepProps extends SweepOptions {
  /** Change it to sweep to the new children. */
  swapKey: string | number;
  children: ReactNode;
  /** Runs when the wave has left. */
  onDone?: () => void;
  className?: string;
}

const COLORS = ["var(--op-sky)", "var(--op-coral)", "var(--op-lemon)", "var(--op-mint)"];

// The last press, so a wave can start under the finger. A key press forgets it.
let press: { x: number; y: number } | null = null;
if (typeof window !== "undefined") {
  addEventListener("pointerdown", (e) => (press = { x: e.clientX, y: e.clientY }), { capture: true, passive: true });
  addEventListener("keydown", () => (press = null), { capture: true, passive: true });
}

const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** The starting point in px from the top left of `box`. */
function startPoint(origin: SweepOrigin, box: DOMRect, rtl: boolean) {
  const c = middle(box);
  let p: { x: number; y: number };
  if (origin instanceof Element) p = middle(origin.getBoundingClientRect());
  else if (typeof origin === "object") p = origin;
  else if (origin === "top") p = { x: c.x, y: box.top };
  else if (origin === "bottom") p = { x: c.x, y: box.bottom };
  else if (origin === "start" || origin === "end") p = { x: (origin === "start") === rtl ? box.right : box.left, y: c.y };
  else if (origin === "pointer") {
    const el = document.activeElement;
    p = press ?? (el && el !== document.body ? middle(el.getBoundingClientRect()) : c);
  } else p = c;
  return { x: p.x - box.left, y: p.y - box.top };
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** The front bursts out, then drifts. */
const travel = (x: number) => 1 - (1 - clamp(x)) ** 5;

const timing = ({ duration = 3, gather = 0.9, gravity = 0, particles = 0 }: SweepOptions) => ({
  wait: gravity > 0 || particles > 0 ? Math.max(0, gather) : 0,
  cross: Math.max(0.3, duration),
});

const SVG = "http://www.w3.org/2000/svg";
let count = 0;

/** Only Chromium runs this filter on live content smoothly. Elsewhere everything but the bend plays. */
const canBend = () => /Chrom(e|ium)\//.test(navigator.userAgent);

const MAP = 256;

/**
 * A filter that bends content: pictures of directions, read by the browser's displacement filter.
 * Red moves pixels sideways, green up and down, and mid grey leaves them. `shape` gives the move
 * at a point of a square from -1 to 1, as a share of `strength` px. One picture has only 256 steps,
 * which shows as jagged text, so a second one carries the remainder.
 */
function makeBend(w: number, h: number, scroll: () => number, strength: number, shape: (x: number, y: number) => number[]) {
  const pictures = [0, 1].map(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = MAP;
    const ctx = canvas.getContext("2d");
    return { canvas, ctx, image: ctx?.createImageData(MAP, MAP) };
  });
  for (let j = 0; j < MAP; j++) {
    for (let i = 0; i < MAP; i++) {
      const move = shape(((i + 0.5) / MAP) * 2 - 1, ((j + 0.5) / MAP) * 2 - 1);
      const k = (j * MAP + i) * 4;
      for (let c = 0; c < 2; c++) {
        const exact = 128 + clamp(move[c], -1, 1) * 120;
        const whole = Math.round(exact);
        if (pictures[0].image) pictures[0].image.data[k + c] = whole;
        if (pictures[1].image) pictures[1].image.data[k + c] = 128 + (exact - whole) * 240;
      }
      for (const { image } of pictures) image?.data.set([128, 255], k + 2);
    }
  }

  const id = `opal-bend-${++count}`;
  const make = (tag: string, attrs: Record<string, string | number>, parent: Element) => {
    const el = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    parent.append(el);
    return el;
  };
  const svg = make("svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute;pointer-events:none" }, document.body);
  const units = { filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" };
  const filter = make("filter", { id, x: 0, y: scroll(), width: w, height: h, ...units }, svg);
  make("feFlood", { "flood-color": "rgb(128,128,128)", result: "still" }, filter);
  const images = pictures.map(({ canvas, ctx, image }, n) => {
    if (image) ctx?.putImageData(image, 0, 0);
    const el = make("feImage", { href: canvas.toDataURL(), preserveAspectRatio: "none", result: `map${n}` }, filter);
    const merge = make("feMerge", { result: `field${n}` }, filter);
    make("feMergeNode", { in: "still" }, merge);
    make("feMergeNode", { in: `map${n}` }, merge);
    return el;
  });
  const moves = images.map((_, n) =>
    make("feDisplacementMap", { in: n ? "bent0" : "SourceGraphic", in2: `field${n}`, scale: 0, xChannelSelector: "R", yChannelSelector: "G", result: `bent${n}` }, filter),
  );
  const smoothing = make("feGaussianBlur", { in: "bent1", stdDeviation: 0 }, filter);
  return {
    url: `url(#${id})`,
    /** Puts the square's middle at x, y with `reach` px to each side. */
    place: (x: number, y: number, reach: number) => {
      // The page can still be gliding from an earlier scroll. The bend goes with it.
      const top = scroll();
      filter.setAttribute("y", String(top));
      for (const el of images) {
        el.setAttribute("x", (x - reach).toFixed(1));
        el.setAttribute("y", (y + top - reach).toFixed(1));
        el.setAttribute("width", (reach * 2).toFixed(1));
        el.setAttribute("height", (reach * 2).toFixed(1));
      }
    },
    set: (amount: number) => {
      const scale = (amount * strength * 255) / 120;
      moves[0].setAttribute("scale", scale.toFixed(3));
      moves[1].setAttribute("scale", (scale / 240).toFixed(4));
      smoothing.setAttribute("stdDeviation", Math.min(0.35, Math.abs(amount)).toFixed(3));
    },
    remove: () => svg.remove(),
  };
}

/*
 * The wave's light. Its shape (a short glow ahead of the front, a long uneven tail, a pale crest and
 * colour that stays on the edges), its timing and its specks are adapted from liquid-glass:
 * https://github.com/bilalgursen/liquid-glass, MIT License, Copyright (c) 2026 Bilal Abdullah Gürşen.
 * Keep this notice with the code.
 */
const VERTEX = `#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

const LIGHT = `#version 300 es
precision highp float;
uniform vec2 uSize, uFrom;
uniform float uDpr, uRadius, uTime, uGlow, uSwell, uWaves, uLead, uTail, uShine, uEdge, uClear, uLine, uCorner, uLight;
uniform vec3 uColors[8];
uniform int uCount;
out vec4 color;
const float PI = 3.14159265;

vec3 flow(float u) {
  float x = fract(u) * float(uCount);
  int i = min(int(x), uCount - 1);
  float m = fract(x);
  return mix(uColors[i], uColors[(i + 1) % uCount], m * m * (3.0 - 2.0 * m));
}
vec3 srgb(vec3 c) {
  vec3 q = vec3(c.x + 0.3963377774 * c.y + 0.2158037573 * c.z, c.x - 0.1055613458 * c.y - 0.0638541728 * c.z, c.x - 0.0894841775 * c.y - 1.2914855480 * c.z);
  q = q * q * q;
  vec3 v = clamp(vec3(4.0767416621 * q.x - 3.3077115913 * q.y + 0.2309699292 * q.z, -1.2684380046 * q.x + 2.6097574011 * q.y - 0.3413193965 * q.z, -0.0041960863 * q.x - 0.7034186147 * q.y + 1.7076147010 * q.z), 0.0, 1.0);
  return mix(12.92 * v, 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), v));
}
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 v = p - uFrom;
  float a = atan(v.y, v.x);
  float bend = 0.62 * sin(uWaves * a + uTime * 1.1) + 0.38 * sin((uWaves + 1.0) * a - uTime * 1.5 + 1.7);
  float d = length(v) - uRadius + uSwell * bend;

  vec2 q = abs(p - uSize * 0.5) - (uSize * 0.5 - uCorner);
  float inset = max(0.0, -(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCorner));

  float lobes = 0.5 + 0.5 * sin(2.0 * a + uTime * 1.4) * cos(a - uTime * 0.7 + 1.2);
  float band = 0.0;
  if (d >= 0.0 && d < uLead) {
    float k = 1.0 - d / uLead;
    band = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
  } else if (d < 0.0) {
    band = pow(1.0 - clamp(-d / (uTail * mix(0.55, 1.35, lobes)), 0.0, 1.0), 2.3);
  }
  band *= uGlow * mix(0.72, 1.0, exp(-inset / 140.0));

  vec2 c = (p - uSize * 0.5) / uSize;
  float around = atan(c.y, c.x);
  float thick = 0.35 + 0.95 * pow(0.5 + 0.5 * sin(around * 3.0 + uTime * 0.5) * cos(around * 2.0 - uTime * 0.35 + 0.8), 1.5) * 2.0;
  float shimmer = 0.5 + 0.5 * sin(uTime * 3.4 - around * 2.0);
  float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
  float gap = length(v);
  float rim = exp(-pow(inset / (13.0 * thick), 2.0)) * reached * smoothstep(-200.0, 200.0, gap - uClear) * uEdge * (0.75 + 0.25 * shimmer);
  float line = (1.0 - smoothstep(0.7, 1.5, inset)) * reached * smoothstep(-200.0, 200.0, gap - uLine) * uEdge * (0.5 + 0.5 * shimmer);

  float body = 1.0 - (1.0 - band) * (1.0 - rim);
  float total = 1.0 - (1.0 - body) * (1.0 - line * 0.8);
  if (total < 0.002) { color = vec4(0.0); return; }

  vec3 lab = flow(0.62 + a / (2.0 * PI) + uTime * 0.13 + d * 0.0015);
  lab.yz *= mix(1.15, 1.35, uLight);
  // The crest: pale just behind the front, softer on a light page where white has nothing to shine against.
  lab = mix(lab, vec3(0.99, 0.0, 0.0), uShine * mix(1.0, 0.55, uLight) * exp(-pow((d + 8.0) / 26.0, 2.0)));
  vec3 edge = flow(around / (2.0 * PI) + uTime * 0.16);
  edge.yz *= 1.35;
  lab = mix(lab, edge, rim / (rim + band + 0.0001));
  vec3 rgb = srgb(lab);
  vec3 thread = mix(srgb(edge), vec3(1.0), 0.6 * (1.0 - uLight));
  rgb = mix(rgb, thread, line * 0.8 / total);
  float noise = grain(gl_FragCoord.xy) * 2.0 / 255.0;
  float o = clamp(total + noise, 0.0, 1.0);
  color = vec4(clamp(rgb + noise, 0.0, 1.0) * o, o);
}`;

/** An sRGB colour, 0 to 255, in OKLab, where colours mix without going grey. */
function oklab([r, g, b]: ArrayLike<number> & Iterable<number>) {
  const lin = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const [x, y, z] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * x + 0.5363325363 * y + 0.0514459929 * z);
  const m = Math.cbrt(0.2119034982 * x + 0.6806995451 * y + 0.1073969566 * z);
  const s = Math.cbrt(0.0883024619 * x + 0.2817188376 * y + 0.6299787005 * z);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

/** Draws the light on a clear canvas. Without WebGL there is none, and the content still changes softly. */
function makeLight(canvas: HTMLCanvasElement, fixed: Record<string, number | number[]>, colors: number[][]) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, LIGHT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const places = new Map<string, WebGLUniformLocation | null>();
  const set = (values: Record<string, number | number[]>) => {
    for (const [k, v] of Object.entries(values)) {
      if (!places.has(k)) places.set(k, gl.getUniformLocation(program, k));
      const place = places.get(k) ?? null;
      if (typeof v === "number") gl.uniform1f(place, v);
      else gl.uniform2f(place, v[0], v[1]);
    }
  };
  set(fixed);
  gl.uniform3fv(gl.getUniformLocation(program, "uColors"), colors.flat());
  gl.uniform1i(gl.getUniformLocation(program, "uCount"), colors.length);
  return {
    draw: (values: Record<string, number>) => {
      set(values);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    remove: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** Steady numbers from 0 to 1, so a speck keeps its own path. */
const noise = (i: number, salt: number) => {
  const n = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

const RADIUS = "--opal-sweep-radius";
let registered = false;
/** A length the browser can animate, so the cut between old and new can be soft. */
function registerRadius() {
  if (registered) return;
  registered = true;
  try {
    CSS.registerProperty({ name: RADIUS, syntax: "<length>", inherits: false, initialValue: "0px" });
  } catch {
    // Already registered by another copy of this file.
  }
}

interface Wave {
  /** Seconds: the pull, the time until the new content covers the box, and the end of the last light. */
  wait: number;
  covered: number;
  total: number;
  /** Styles and keyframes for the new content, which appears softly behind the front. */
  mask: string;
  radii: string[];
  /** The ring where the content goes soft. */
  focus: { mask: string; blur: string; opacity: number[] } | null;
  /** Filters for the old content (the pull) and the new (the swell). */
  pull: string | null;
  swell: string | null;
  draw: (seconds: number) => void;
  remove: () => void;
}

const STEPS = 60;

/** One wave for a box, drawn inside `stage`. */
function makeWave(stage: HTMLElement, box: DOMRect, options: SweepOptions, scroll = () => 0): Wave {
  const { origin = "pointer", colors = COLORS, band = 90, wobble = 14, softness = 10 } = options;
  const [gravity, lens, shine, edge] = [options.gravity ?? 0, options.lens ?? 0.5, options.shine ?? 0.6, options.edge ?? 0.7].map((v) => clamp(v));
  const particles = Math.round(clamp(options.particles ?? 0, 0, 400));
  const waves = Math.max(1, Math.round(options.waves ?? 2));
  const { wait, cross } = timing(options);
  const { width: w, height: h } = box;
  const { x, y } = startPoint(origin, box, getComputedStyle(stage).direction === "rtl");
  const cover = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  // The press can be outside the box (a button under a card), so the pull reaches that much further.
  const outside = Math.hypot(Math.max(0, -x, x - w), Math.max(0, -y, y - h));
  const reach = outside + 170 + gravity * 170;
  const corner = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(stage.parentElement ?? stage).borderTopLeftRadius) || 0);
  const blend = 45 + wobble * 0.6;
  const crossed = cover + wobble + blend;
  const first = outside + 12;
  const radiusAt = (since: number) => first + (crossed + 100 - first) * travel(since / cross);

  let covered = cross;
  for (let i = STEPS; i > 0 && radiusAt((i / STEPS) * cross) > crossed; i--) covered = (i / STEPS) * cross;
  // Long enough for the swell to come to rest, so the content is already still when it is handed back.
  covered = Math.max(covered, cross * 0.52);
  const radii = Array.from({ length: STEPS + 1 }, (_, i) => `${(i ? radiusAt((i / STEPS) * covered) : -blend).toFixed(1)}px`);
  /** How alive the wave is: full as it leaves, gone while its last light drifts out. */
  const settle = (since: number) => 1 - smooth(0.2, 0.55, since / cross);
  /** The bend and the blur: they ease to exactly nothing before the content is handed back. */
  const energy = (since: number) => {
    const t = clamp((since / covered - 0.28) / 0.7);
    return smooth(0, 0.05, since / cross) * (1 - t * t * t * (t * (t * 6 - 15) + 10));
  };

  const sheet = (scale: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(w * scale);
    canvas.height = Math.ceil(h * scale);
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;max-width:none";
    stage.append(canvas);
    return canvas;
  };
  const dpr = Math.min(2, devicePixelRatio || 1);
  /** Any CSS colour, variables included, as numbers. */
  const reader = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const read = (c: string) => {
    stage.style.color = "";
    stage.style.color = c;
    const value = getComputedStyle(stage).color;
    stage.style.color = "";
    if (!reader) return [128, 128, 128];
    reader.clearRect(0, 0, 1, 1);
    reader.fillStyle = value;
    reader.fillRect(0, 0, 1, 1);
    return Array.from(reader.getImageData(0, 0, 1, 1).data.slice(0, 3));
  };
  const inks = (colors.length ? colors : COLORS).slice(0, 8).map(read);
  // Dark text means a light page.
  const text = read(getComputedStyle(stage).color);
  const bright = text[0] + text[1] + text[2] < 384;

  // The light is soft, so a large page is drawn a little smaller.
  const scale = Math.min(dpr, Math.sqrt(3_000_000 / Math.max(1, w * h)));
  const canvas = band > 0 || edge > 0 ? sheet(scale) : null;
  const light = canvas && makeLight(canvas, { uSize: [w, h], uFrom: [x, y], uDpr: scale, uWaves: waves, uLead: Math.max(1, band * 0.87), uTail: Math.max(1, band * 2), uShine: shine, uCorner: corner, uLight: bright ? 1 : 0 }, inks.map(oklab));
  const dots = particles > 0 ? sheet(dpr) : null;
  const pen = dots?.getContext("2d") ?? null;
  const speckInk = inks.map((c) => `rgb(${c.map((v) => Math.round(bright ? v * 0.3 : 255 - (255 - v) * 0.3)).join(" ")})`);

  /** The nearest point that has content: inside the box, and inside its rounded corners. */
  const inside = (px: number, py: number) => {
    const qx = clamp(px, 3, w - 3);
    const qy = clamp(py, 3, h - 3);
    if (corner <= 3) return [qx, qy];
    const cx = clamp(qx, corner, w - corner);
    const cy = clamp(qy, corner, h - corner);
    const far = Math.hypot(qx - cx, qy - cy);
    const k = far > corner - 3 ? (corner - 3) / far : 1;
    return [cx + (qx - cx) * k, cy + (qy - cy) * k];
  };
  const pulling = 20 + gravity * 62;
  const pull =
    gravity > 0 && canBend()
      ? makeBend(w, h, scroll, pulling, (dx, dy) => {
          const d = Math.hypot(dx, dy);
          if (d >= 1) return [0, 0];
          // Nothing at the centre and the rim, strongest a third of the way out.
          const f = 6.75 * (1 - d) ** 2 * pulling;
          const px = x + dx * reach;
          const py = y + dy * reach;
          const [sx, sy] = inside(px + dx * f, py + dy * f);
          return [(sx - px) / pulling, (sy - py) / pulling];
        })
      : null;
  pull?.place(x, y, reach);
  /** The swell: a ring at `CREST` of the square, short ahead of the front and longer behind it. */
  const CREST = 0.74;
  const swell =
    lens > 0 && canBend()
      ? makeBend(w, h, scroll, lens * 44, (dx, dy) => {
          const d = Math.hypot(dx, dy) || 1;
          const u = (d - CREST) / (d > CREST ? 0.1 : 0.2);
          const f = d < 1 ? Math.exp(-u * u) * (1 - smooth(0.92, 1, d)) : 0;
          return [(-dx / d) * f, (-dy / d) * f];
        })
      : null;

  const speck = (i: number, px: number, py: number, alpha: number) => {
    if (!pen || alpha < 0.02) return;
    const small = noise(i, 4);
    pen.globalAlpha = Math.min(1, alpha);
    pen.fillStyle = speckInk[i % speckInk.length];
    pen.beginPath();
    pen.arc(px, py, 0.55 + 0.75 * small * small, 0, Math.PI * 2);
    pen.fill();
  };

  const draw = (seconds: number) => {
    const since = seconds - wait;
    const gathered = wait ? smooth(0, wait, seconds) : 0;
    const x01 = since / cross;
    const radius = since < 0 ? first + (60 + gravity * 90) * (1 - gathered) : radiusAt(since);
    const collected = 0.3 * gathered;
    const glow = since < 0 ? collected : (collected + (1 - collected) * smooth(0, 0.07, x01)) * settle(since);
    // The edges clear from the start outwards, after the front, and the thin line goes last.
    const clear = (from: number, to: number) => -200 + (cover + 460) * smooth(from, to, x01);
    light?.draw({
      uRadius: radius,
      uTime: seconds,
      uGlow: band > 0 ? glow * 0.88 : 0,
      uSwell: wobble * smooth(0, 0.3, travel(x01)),
      uEdge: since < 0 ? 0 : edge * smooth(0, 0.1, x01) * (1 - smooth(0.86, 1, x01)),
      uClear: clear(0, 0.75),
      uLine: clear(0.16, 0.98),
    });
    if (since < 0) pull?.place(x, y, reach);
    pull?.set(gathered * (1 - smooth(0, 0.22, since)));
    if (swell && since >= 0) {
      swell.place(x, y, radius / CREST);
      swell.set(energy(since));
    }

    if (!pen || !dots) return;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, dots.width, dots.height);
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < particles; i++) {
      const glint = (0.35 + 0.65 * noise(i, 5)) * (0.7 + 0.3 * Math.sin(seconds * (8 + 12 * noise(i, 6)) + i));
      if (since < 0) {
        // Short darts towards the start, each from a new place, faster as they go.
        const beats = seconds / (0.2 + 0.16 * noise(i, 7)) + noise(i, 8);
        const beat = Math.floor(beats);
        const along = beats - beat;
        const seed = i + beat * 53;
        const a = noise(seed, 1) * Math.PI * 2;
        const away = outside + 34 + (60 + reach * 0.5) * noise(seed, 2) * (1 - gathered * 0.45) - 26 * along * along;
        const seen = smooth(0, 0.25, along) * (1 - smooth(0.55, 1, along)) * smooth(0, wait * 0.35, seconds) * (1 - smooth(wait * 0.8, wait, seconds));
        speck(i, x + Math.cos(a) * away, y + Math.sin(a) * away, seen * glint);
        continue;
      }
      // Then each drifts out on its own heading and pace, swaying a little, until it burns out.
      const life = cross * (0.4 + 0.6 * noise(i, 9));
      const a = noise(i, 1) * Math.PI * 2;
      const pace = 0.3 + 0.7 * Math.sqrt(noise(i, 2));
      const away = outside + 12 + (radius - first) * pace * 0.72 + (15 + 50 * noise(i, 3)) * since;
      const sway = (3 + 11 * noise(i, 10)) * Math.sin((2.5 + 3.5 * noise(i, 11)) * since + i) * Math.min(since / 0.25, 1);
      speck(i, x + Math.cos(a) * away - Math.sin(a) * sway, y + Math.sin(a) * away + Math.cos(a) * sway, glint * (1 - smooth(life * 0.55, life, since)));
    }
  };

  const at = `at ${x.toFixed(1)}px ${y.toFixed(1)}px`;
  const r = (offset: number) => `calc(var(${RADIUS}) ${offset < 0 ? "-" : "+"} ${Math.abs(offset).toFixed(1)}px)`;
  return {
    wait,
    covered,
    total: wait + cross,
    mask: `radial-gradient(circle ${at}, #000 ${r(-blend)}, transparent ${r(blend)})`,
    radii,
    focus:
      softness > 0
        ? {
            mask: `radial-gradient(circle ${at}, transparent ${r(-150)}, #000 ${r(-24)}, #000 ${r(8)}, transparent ${r(64)})`,
            blur: `blur(${softness}px)`,
            opacity: radii.map((_, i) => Number(energy((i / STEPS) * covered).toFixed(3))),
          }
        : null,
    pull: pull?.url ?? null,
    swell: swell?.url ?? null,
    draw,
    remove: () => {
      light?.remove();
      canvas?.remove();
      dots?.remove();
      pull?.remove();
      swell?.remove();
    },
  };
}

/** Runs `draw` on every frame for `seconds`, on the browser's own clock, so a slow page never jumps ahead. */
function play(stage: HTMLElement, wave: Wave, from: number, to: number) {
  // Not opacity: animating that would cut the soft focus inside the stage off from the content under it.
  const clock = stage.animate({ "--opal-sweep-clock": ["0", "0"] }, { duration: Math.max(1, (to - from) * 1000) });
  let frame = 0;
  const tick = () => {
    wave.draw(from + Number(clock.currentTime ?? 0) / 1000);
    frame = requestAnimationFrame(tick);
  };
  tick();
  const stop = () => {
    cancelAnimationFrame(frame);
    clock.cancel();
  };
  // True when it played to the end, false when it was stopped.
  const ended = clock.finished.then(
    () => {
      cancelAnimationFrame(frame);
      return true;
    },
    () => false,
  );
  return { ended, stop };
}

/** The new content waits, hidden, while the old is pulled in; then the front uncovers it. */
const uncover = (wave: Wave, delay: number): KeyframeAnimationOptions => ({ duration: wave.covered * 1000, delay: delay * 1000, fill: "both" });

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Turns an area to its next content with a soft band of colour. Change `swapKey`
 * and the wave leaves the point that was pressed, showing the new children behind it.
 */
export function Sweep({ swapKey, children, onDone, className, ...options }: SweepProps) {
  const [now, setNow] = useState({ key: swapKey, node: children });
  const [before, setBefore] = useState<{ key: string | number; node: ReactNode } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const latest = useRef({ options, onDone });

  if (swapKey !== now.key) {
    setBefore(now);
    setNow({ key: swapKey, node: children });
  } else if (children !== now.node) {
    setNow({ key: swapKey, node: children });
  }

  useLayoutEffect(() => {
    latest.current = { options, onDone };
  });

  const from = before?.key;
  useLayoutEffect(() => {
    const el = next.current;
    if (from === undefined || !el || !box.current || !stage.current) return;
    const { options, onDone } = latest.current;
    const finish = () => {
      setBefore(null);
      onDone?.();
    };
    let animation: Animation | undefined;
    if (calm()) {
      animation = el.animate({ opacity: [0, 1] }, { duration: 200 });
      animation.finished.then(finish, () => {});
    } else {
      registerRadius();
      const wave = makeWave(stage.current, box.current.getBoundingClientRect(), options);
      const old = last.current;
      if (old && wave.pull) old.style.filter = wave.pull;
      if (wave.swell) el.style.filter = wave.swell;
      el.style.maskImage = wave.mask;
      const running = [el.animate({ [RADIUS]: wave.radii }, uncover(wave, wave.wait))];
      let soft: HTMLElement | null = null;
      if (wave.focus) {
        soft = document.createElement("div");
        soft.style.cssText = `position:absolute;inset:0;backdrop-filter:${wave.focus.blur};-webkit-backdrop-filter:${wave.focus.blur}`;
        soft.style.maskImage = wave.focus.mask;
        stage.current.prepend(soft);
        running.push(soft.animate({ [RADIUS]: wave.radii, opacity: wave.focus.opacity }, uncover(wave, wave.wait)));
      }
      running[0].finished.then(
        () => {
          // The old content is fully covered: only the last light is still playing.
          el.style.maskImage = el.style.filter = "";
          if (old) old.style.visibility = "hidden";
        },
        () => {},
      );
      const { ended, stop } = play(stage.current, wave, 0, wave.total);
      ended.then((all) => all && finish());
      return () => {
        stop();
        running.forEach((a) => a.cancel());
        el.style.maskImage = el.style.filter = "";
        if (old) old.style.filter = old.style.visibility = "";
        soft?.remove();
        wave.remove();
      };
    }
    return () => animation?.cancel();
  }, [from, now.key]);

  const layers = before && before.key !== now.key ? [before, now] : [now];
  return (
    <div ref={box} className={cn("relative grid grid-cols-[minmax(0,1fr)]", before && "overflow-clip", className)}>
      {layers.map((l) => {
        const old = l !== now;
        return (
          <div key={l.key} ref={old ? last : next} inert={old} aria-hidden={old || undefined} className={cn("min-w-0 [grid-area:1/1]", !old && "relative")}>
            {l.node}
          </div>
        );
      })}
      <div ref={stage} aria-hidden className="pointer-events-none absolute inset-0 z-10" />
    </div>
  );
}

const SCROLL_KEYS = new Set([" ", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

/** Keeps the page where it is while the wave crosses it. Returns the way to let go. */
function holdScroll() {
  const stop = (e: Event) => {
    // Two fingers may still zoom.
    if (e instanceof WheelEvent ? e.ctrlKey : "touches" in e && (e as TouchEvent).touches.length > 1) return;
    if (e.cancelable) e.preventDefault();
    // Smooth scrolling libraries listen too, and would move the page themselves.
    e.stopImmediatePropagation();
  };
  const key = (e: KeyboardEvent) => {
    const on = e.target instanceof Element ? e.target : null;
    const typing = on?.closest("input, textarea, select, [contenteditable]");
    // Space presses a button, it does not scroll from there.
    if (SCROLL_KEYS.has(e.key) && !typing && !(e.key === " " && on?.closest("button, a"))) e.preventDefault();
  };
  const options = { capture: true, passive: false };
  addEventListener("wheel", stop, options);
  addEventListener("touchmove", stop, options);
  addEventListener("keydown", key, options);
  return () => {
    removeEventListener("wheel", stop, options);
    removeEventListener("touchmove", stop, options);
    removeEventListener("keydown", key, options);
  };
}

const PAGE_CSS = `
:root[data-opal-sweep]::view-transition-old(root), :root[data-opal-sweep]::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
:root[data-opal-sweep]::view-transition-new(root) { z-index: 1; }
:root[data-opal-sweep]::view-transition-group(opal-sweep-focus) { z-index: 2; animation: none; }
:root[data-opal-sweep]::view-transition-group(opal-sweep) { z-index: 3; animation: none; }
:root[data-opal-sweep]::view-transition-new(opal-sweep) { animation: none; }
:root[data-opal-sweep]::view-transition-old(opal-sweep) { display: none; }
`;

/**
 * The same wave across the whole page: change the language, the theme or the route
 * inside `change`. The page does not scroll while the wave crosses it. Where the browser cannot do it, or motion is reduced, the page just changes.
 */
export async function sweepPage(change: () => void | Promise<void>, options: SweepOptions = {}) {
  const root = document.documentElement;
  if (typeof document.startViewTransition !== "function" || calm() || "opalSweep" in root.dataset) return void (await change());
  registerRadius();
  // Read before the change, while the pressed element is still on the page.
  const page = new DOMRect(0, 0, innerWidth, innerHeight);
  const point = startPoint(options.origin ?? "pointer", page, getComputedStyle(root).direction === "rtl");
  const layer = (name: string) => {
    const el = document.createElement("div");
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `position:fixed;inset:0;overflow:clip;pointer-events:none;z-index:2147483647;view-transition-name:${name}`;
    document.body.append(el);
    return el;
  };
  const focus = layer("opal-sweep-focus");
  const stage = layer("opal-sweep");
  const wave = makeWave(stage, page, { ...options, origin: point }, () => scrollY);
  const freeScroll = holdScroll();
  const style = document.createElement("style");
  style.textContent = `${PAGE_CSS}:root[data-opal-sweep]::view-transition-new(root) { mask-image: ${wave.mask}; }${
    wave.focus ? `:root[data-opal-sweep]::view-transition-group(opal-sweep-focus) { backdrop-filter: ${wave.focus.blur}; -webkit-backdrop-filter: ${wave.focus.blur}; mask-image: ${wave.focus.mask}; }` : ""
  }`;
  document.head.append(style);
  root.dataset.opalSweep = "";
  const filter = root.style.filter;
  let playing: ReturnType<typeof play> | null = null;
  /** Gives the page back: from here on it can be used, and swept again. */
  let held = true;
  const letGo = () => {
    if (!held) return;
    held = false;
    freeScroll();
    root.style.filter = filter;
    style.remove();
    focus.remove();
    stage.style.viewTransitionName = "none";
    delete root.dataset.opalSweep;
  };
  try {
    if (wave.wait) {
      // The live page is pulled in first. The browser then takes its picture as it is, bent.
      if (wave.pull) root.style.filter = wave.pull;
      playing = play(stage, wave, 0, wave.wait);
      await playing.ended;
    }
    const transition = document.startViewTransition(async () => {
      root.style.filter = filter;
      let work: void | Promise<void> = undefined;
      flushSync(() => {
        work = change();
      });
      await work;
      if (wave.swell) root.style.filter = wave.swell;
    });
    await transition.ready;
    const move = (pseudoElement: string, keyframes: PropertyIndexedKeyframes) => root.animate(keyframes, { ...uncover(wave, 0), pseudoElement });
    move("::view-transition-new(root)", { [RADIUS]: wave.radii });
    if (wave.focus) move("::view-transition-group(opal-sweep-focus)", { [RADIUS]: wave.radii, opacity: wave.focus.opacity });
    playing = play(stage, wave, wave.wait, wave.total);
    await transition.finished;
    letGo();
    await playing.ended;
  } finally {
    letGo();
    playing?.stop();
    wave.remove();
    stage.remove();
  }
}
