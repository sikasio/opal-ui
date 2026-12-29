"use client";

import { useCallback, useEffect, useRef } from "react";
import { Broom, Drop, Lightning, PaintRoller, Snowflake, Wrench } from "@phosphor-icons/react";
import { animate, useInView, useReducedMotion } from "motion/react";

/** The middle of the app icon. Everything flies out from here. */
const HOME = { x: 450, y: 215 };
/** Each home service: how far it flies, its size, tilt and Opal colour. */
const jobs = [
  { Icon: Drop, x: -300, y: -96, r: 46, tilt: -10, color: "var(--op-sky)" },
  { Icon: Wrench, x: 306, y: -64, r: 48, tilt: 14, color: "var(--op-coral)" },
  { Icon: PaintRoller, x: -178, y: -168, r: 32, tilt: 12, color: "var(--op-coral)" },
  { Icon: Broom, x: 184, y: -160, r: 38, tilt: -12, color: "var(--op-mint)" },
  { Icon: Lightning, x: -196, y: 62, r: 36, tilt: 8, color: "var(--op-lemon)" },
  { Icon: Snowflake, x: 206, y: 66, r: 32, tilt: 10, color: "var(--op-sky)" },
] as const;

/** The letter in one stroke, then the jump from its end to where the spark lives. */
const LETTER = "M9 71C43 71 85 59 85 35 85 11 41 14 30 55 19.5 94.2 53.1 108.41 81.06 95.23";
const JUMP = "M81.06 95.23C94 89 103 42 113.36 80.01";
const SPARK = "M57.6 37.6C53.6 55.6 47.6 61.6 29.6 65.6 26.4 66.3 26.4 69.7 29.6 70.4 47.6 74.4 53.6 80.4 57.6 98.4 58.3 101.6 61.7 101.6 62.4 98.4 66.4 80.4 72.4 74.4 90.4 70.4 93.6 69.7 93.6 66.3 90.4 65.6 72.4 61.6 66.4 55.6 62.4 37.6 61.7 34.4 58.3 34.4 57.6 37.6Z";
/** Wet ink behind the pen: thin layers of different length, so cyan dries to white without steps. */
const ink = Array.from({ length: 12 }, (_, i) => 0.3 * (1 - i / 13));

const WRITE = 1.25;
const LAND = WRITE + 0.46;
const END = LAND + 1.5;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** How far a part is, from 0 to 1, when it starts at `from` and takes `time` seconds. */
const part = (t: number, from: number, time: number) => clamp((t - from) / time);
const inOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const out = (v: number) => 1 - (1 - v) ** 3;
/** Goes a little too far, then settles. */
const spring = (v: number) => (v === 0 || v === 1 ? v : 1 - Math.exp(-6.5 * v) * Math.cos(9 * v));

/** Draws one moment, `t` seconds in. Everything follows this one clock, so nothing can appear out of step. */
function draw(svg: SVGSVGElement, t: number) {
  const all = <E extends SVGElement>(name: string) => [...svg.querySelectorAll<E>(`[data-part=${name}]`)];
  const [letter] = all<SVGPathElement>("letter");
  const [jump] = all<SVGPathElement>("jump");
  const [spark] = all("spark");
  const [ring] = all("ring");
  const [tile] = all("tile");

  // The pen leans in as it writes, so the line grows from thin to full.
  const w = inOut(part(t, 0, WRITE));
  const thick = 13 + 8 * out(part(t, 0, WRITE * 0.7));
  for (const [i, line] of [letter, ...all<SVGPathElement>("ink")].entries()) {
    // The gap is longer than the line. Otherwise the round end of the next dash shows as a dot.
    const long = i === 0 ? w : Math.min(w, ink[i - 1] * (1 - part(t, WRITE * 0.82, 0.4)));
    line.setAttribute("stroke-dasharray", `${long} 3`);
    line.setAttribute("stroke-dashoffset", String(long - w));
    line.setAttribute("stroke-width", String(thick));
    line.setAttribute("visibility", long > 0.002 ? "visible" : "hidden");
  }

  // Off the end of the letter, with a thin tail that catches up.
  const j = part(t, WRITE, LAND - WRITE) ** 1.15;
  const tail = part(t, WRITE + 0.14, LAND - WRITE) ** 1.15;
  jump.setAttribute("stroke-dasharray", `${Math.max(0, j - tail)} 3`);
  jump.setAttribute("stroke-dashoffset", String(-tail));
  jump.setAttribute("visibility", j > 0 && j - tail > 0.002 ? "visible" : "hidden");

  // The spark is the pen. It lands, and only then opens to its full size.
  const at = j > 0 ? jump.getPointAtLength(jump.getTotalLength() * j) : letter.getPointAtLength(letter.getTotalLength() * w);
  const open = spring(part(t, LAND, 0.9));
  const size = 0.3 * out(part(t, 0, 0.25)) + 0.12 * j + 0.58 * open;
  spark.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${-630 * (1 - out(part(t, 0, LAND + 0.5)))}) scale(${0.5793 * size}) translate(-60 -68)`);

  // White on the wet ink, cyan once it is in the air.
  spark.setAttribute("fill", `color-mix(in oklab, #20d5dd ${Math.round(100 * clamp(j * 2.5))}%, #fff)`);

  const r = part(t, LAND, 0.7);
  ring.setAttribute("r", String(8 + 44 * out(r)));
  ring.setAttribute("stroke-width", String(5 * (1 - r)));
  ring.setAttribute("opacity", r > 0 && r < 1 ? String(0.9 * (1 - r)) : "0");

  // The tile takes the hit, and that pushes the services out from behind it.
  const hit = part(t, LAND - 0.02, 0.55);
  const press = 1 - 0.05 * Math.sin(hit * Math.PI * 2) * (1 - hit);
  tile.setAttribute("transform", `translate(${HOME.x} ${HOME.y}) scale(${2 * press}) translate(-60 -60)`);
  for (const [i, g] of all("job").entries()) {
    const { x, y, tilt } = jobs[i];
    const v = part(t, LAND + 0.05 + i * 0.05, 1.1);
    const go = spring(v);
    // They rise first and then spread, so the way out is a curve.
    const lift = -46 * Math.sin(Math.PI * out(v));
    g.setAttribute("transform", `translate(${HOME.x + x * go} ${HOME.y + y * go + lift}) rotate(${tilt + (x < 0 ? 140 : -140) * (1 - out(v))}) scale(${out(clamp(v * 1.6))})`);
  }
}

/** The Easy Services logo. The spark writes the e, jumps off its end and opens, and the home services fly out. Plays when it is first seen and on hover. */
export function EasyServicesLogo({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const playing = useRef<ReturnType<typeof animate> | null>(null);
  const written = useRef(false);
  const seen = useInView(ref, { once: true, amount: 0.7 });
  const near = useInView(ref);
  const reduce = useReducedMotion();
  const play = useCallback(() => {
    // A second hover while it plays would make everything jump back.
    if (reduce || playing.current || !ref.current) return;
    const svg = ref.current;
    const forward = () => {
      written.current = true;
      playing.current = animate(0, END, { duration: END, ease: "linear", onUpdate: (t) => draw(svg, t), onComplete: () => (playing.current = null) });
    };
    // Again: first everything goes back the way it came, quickly.
    if (written.current) playing.current = animate(LAND + 0.8, 0, { duration: 0.75, ease: [0.5, 0, 0.6, 1], onUpdate: (t) => draw(svg, t), onComplete: forward });
    else forward();
  }, [reduce]);
  useEffect(() => {
    if (!ref.current) return;
    // Less motion: everything is simply in its place.
    if (reduce) draw(ref.current, END);
    else if (seen) play();
  }, [seen, reduce, play]);
  useEffect(() => () => {
    playing.current?.stop();
    playing.current = null;
  }, []);

  const line = { d: LETTER, pathLength: 1, fill: "none", strokeLinecap: "round" as const, visibility: "hidden" };
  return (
    <svg ref={ref} viewBox="0 0 900 480" className={`overflow-visible ${className}`} role="img" aria-label="Easy Services" onPointerEnter={play}>
      <g aria-hidden>
        {jobs.map(({ Icon, r, color }, i) => (
          <g key={i} data-part="job" transform={`translate(${HOME.x} ${HOME.y}) scale(0)`}>
            <g className="es-float" style={{ animationDuration: `${3.4 + i * 0.35}s`, animationDelay: `${i * -0.9}s`, animationPlayState: near ? "running" : "paused" }}>
              <circle r={r} fill={color} className="[filter:saturate(1.7)_brightness(.96)] dark:[filter:none]" />
              <Icon x={-r * 0.55} y={-r * 0.55} width={r * 1.1} height={r * 1.1} color="#0c293f" weight="fill" />
            </g>
          </g>
        ))}
      </g>
      <g data-part="tile" transform={`translate(${HOME.x} ${HOME.y}) scale(2) translate(-60 -60)`}>
        <rect width="120" height="120" rx="30" fill="#0c293f" className="dark:stroke-white/15" />
        <g transform="translate(13 20.14) scale(.665)">
          <path data-part="letter" {...line} stroke="#fff" />
          {ink.map((long) => (
            <path key={long} data-part="ink" {...line} stroke="#20d5dd" opacity={0.24} />
          ))}
          <path data-part="jump" d={JUMP} pathLength={1} fill="none" stroke="#20d5dd" strokeWidth="5" strokeLinecap="round" visibility="hidden" />
          <circle data-part="ring" cx="113.36" cy="80.01" r="8" fill="none" stroke="#20d5dd" opacity="0" />
          <path data-part="spark" d={SPARK} fill="#20d5dd" transform="scale(0)" />
        </g>
      </g>
      <text x="450" y="440" textAnchor="middle" fill="currentColor" fontSize="84" fontWeight="700" letterSpacing="-3.4">
        Easy Services
      </text>
    </svg>
  );
}
