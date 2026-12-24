"use client";

import { Space_Grotesk } from "next/font/google";
import type { CSSProperties, PointerEvent } from "react";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
});

const TITLE = "Contact";

/* ---------- Plot layout ---------- */

const VX = 620;
const VY = -170;

const COLS = [
  -520, -280, -40, 200, 440,
  680, 920, 1160, 1400, 1640,
];

const ROWS = [30, 82, 150, 236, 300];

const px = (bottomX: number, y: number) =>
  VX + (bottomX - VX) * ((y - VY) / (300 - VY));

const plot = (col: number, row: number) => {
  const [l, r, t, b] = [
    COLS[col],
    COLS[col + 1],
    ROWS[row],
    ROWS[row + 1],
  ];

  return {
    points: `${px(l, t)},${t} ${px(r, t)},${t} ${px(r, b)},${b} ${px(l, b)},${b}`,
    x: (px((l + r) / 2, (t + b) / 2) / 1200) * 100,
    y: ((t + b) / 2 / 300) * 100,
  };
};

const FEATURED = [
  plot(5, 1),
  plot(6, 2),
  plot(4, 0),
];

const DUST = [
  [6, 70, 3, 13],
  [14, 34, 2, 18],
  [23, 84, 2, 15],
  [34, 20, 3, 19],
  [46, 62, 2, 16],
  [55, 30, 2, 14],
  [64, 52, 3, 17],
  [71, 18, 2, 20],
  [79, 64, 3, 12],
  [86, 28, 2, 16],
  [93, 74, 2, 18],
  [40, 44, 2, 21],
];

/* ---------- Cursor interaction ---------- */

function onMove(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;

  const el = e.currentTarget;
  const box = el.getBoundingClientRect();

  const x = (e.clientX - box.left) / box.width;
  const y = (e.clientY - box.top) / box.height;

  el.style.setProperty("--mx", String(x - 0.5));
  el.style.setProperty("--my", String(y - 0.5));
  el.style.setProperty("--sx", `${x * 100}%`);
  el.style.setProperty("--sy", `${y * 100}%`);
}

export default function ContactHero() {
  return (
    <section className="ch" onPointerMove={onMove}>

      <style>{CSS}</style>

      {/* Background Scene */}

      <div className="ch-scene" aria-hidden="true">
        <div className="ch-photo" />
        <div className="ch-lamp" />
      </div>

      <div className="ch-shade" aria-hidden="true" />
      <div className="ch-spot" aria-hidden="true" />

      {/* Animated Plot Layout */}

      <div className="ch-land" aria-hidden="true">

        <svg
          viewBox="0 0 1200 300"
          preserveAspectRatio="none"
        >
          {FEATURED.map((p, i) => (
            <polygon
              key={p.points}
              className="ch-plot"
              points={p.points}
              style={{
                animationDelay: `${2.4 + i * 3}s`,
              }}
            />
          ))}

          {ROWS.map((y) => (
            <line
              key={y}
              x1="0"
              x2="1200"
              y1={y}
              y2={y}
            />
          ))}

          {COLS.map((x) => (
            <line
              key={x}
              x1={px(x, 30)}
              y1="30"
              x2={x}
              y2="300"
            />
          ))}
        </svg>

        {FEATURED.map((p, i) => (
          <span
            key={p.points}
            className="ch-pin"
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                "--d": `${2.4 + i * 3}s`,
              } as CSSProperties
            }
          >
            <i />
            <b />
          </span>
        ))}

      </div>

      {/* Floating Gold Particles */}

      <div className="ch-dust" aria-hidden="true">

        {DUST.map(([left, top, size, time], i) => (
          <span
            key={left}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              animationDuration: `${time}s`,
              animationDelay: `${-i * 1.7}s`,
            }}
          />
        ))}

      </div>

      {/* Corner Frame */}

      <div className="ch-frame" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* Contact Heading */}

      <div className="ch-content">

        <h1
          className={`ch-title ${headingFont.className}`}
          aria-label={TITLE}
        >
          <span className="ch-mask" aria-hidden="true">

            {Array.from(TITLE).map((char, i) => (
              <span
                key={i}
                className="ch-letter"
                style={{ "--i": i } as CSSProperties}
              >
                {char}
              </span>
            ))}

          </span>
        </h1>

      </div>

    </section>
  );
}

const CSS = `

/* =========================================
   HERO SECTION
========================================= */

.ch {
  --ch-navy: var(--color-navy, #07152f);
  --ch-royal: var(--color-royal-blue, #003b91);
  --ch-gold: var(--color-gold, #d4a64a);
  --ch-bg: var(--color-background, #f7f6f2);

  --mx: 0;
  --my: 0;
  --sx: 30%;
  --sy: 45%;

  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;

  width: 100%;
  height: 64svh;
  min-height: 440px;
  max-height: 680px;

  overflow: hidden;
  background: var(--ch-navy);
}

.ch-scene,
.ch-shade,
.ch-spot,
.ch-dust,
.ch-frame,
.ch-land {
  position: absolute;
  pointer-events: none;
}

.ch-shade,
.ch-spot,
.ch-dust {
  inset: 0;
}

/* =========================================
   BACKGROUND IMAGE AND LIGHTING
========================================= */

.ch-scene {
  inset: -18px;
  z-index: -6;
  transition: transform 0.6s ease-out;
}

.ch-photo,
.ch-lamp {
  position: absolute;
  inset: 0;
}

.ch-photo {
  background:
    url("/images/contact-bg.png")
    center / cover no-repeat;

  transform-origin: 75% 50%;
}

.ch-lamp {
  background: radial-gradient(
    ellipse at 72% 45%,
    color-mix(in srgb, var(--ch-gold) 30%, transparent),
    transparent 30%
  );

  mix-blend-mode: screen;
}

.ch-shade {
  z-index: -5;

  background:
    linear-gradient(
      0deg,
      color-mix(in srgb, var(--ch-navy) 85%, transparent),
      transparent 45%
    ),
    linear-gradient(
      90deg,
      color-mix(in srgb, var(--ch-navy) 70%, transparent),
      color-mix(in srgb, var(--ch-royal) 25%, transparent) 42%,
      transparent 70%
    );
}

/* Cursor light */

.ch-spot {
  z-index: -4;

  background: radial-gradient(
    420px circle at var(--sx) var(--sy),
    color-mix(in srgb, var(--ch-royal) 45%, transparent),
    transparent 70%
  );

  mix-blend-mode: screen;
}

/* =========================================
   PLOT LAYOUT
========================================= */

.ch-land {
  left: 0;
  right: 0;
  bottom: 0;
  height: 46%;
  z-index: -3;

  -webkit-mask-image:
    linear-gradient(90deg, #000 45%, transparent 74%);

  mask-image:
    linear-gradient(90deg, #000 45%, transparent 74%);
}

.ch-land svg {
  width: 100%;
  height: 100%;
}

.ch-land line {
  stroke: var(--ch-gold);
  stroke-width: 1;
  stroke-opacity: 0.38;
  vector-effect: non-scaling-stroke;
}

.ch-plot {
  fill: var(--ch-gold);
  opacity: 0.1;
}

.ch-pin {
  position: absolute;
  width: 0;
  height: 0;
}

.ch-pin i {
  position: absolute;

  left: -9px;
  top: -30px;

  width: 18px;
  height: 18px;

  border-radius: 50% 50% 50% 0;
  rotate: -45deg;

  background: var(--ch-gold);
  box-shadow: 0 0 18px var(--ch-gold);
}

.ch-pin i::after {
  content: "";

  position: absolute;
  inset: 5px;

  border-radius: 50%;
  background: var(--ch-navy);
}

.ch-pin b {
  position: absolute;

  left: -22px;
  top: -9px;

  width: 44px;
  height: 18px;

  border: 1.5px solid var(--ch-gold);
  border-radius: 50%;

  opacity: 0.5;
}

/* =========================================
   FLOATING PARTICLES
========================================= */

.ch-dust {
  z-index: -2;
}

.ch-dust span {
  position: absolute;
  border-radius: 50%;

  background: var(--ch-gold);

  box-shadow:
    0 0 9px 2px
    color-mix(in srgb, var(--ch-gold) 45%, transparent);

  opacity: 0;
}

/* =========================================
   CORNER FRAME
========================================= */

.ch-frame {
  inset: 20px;
  z-index: -1;
}

.ch-frame span {
  position: absolute;

  width: 46px;
  height: 46px;

  border: 0 solid var(--ch-gold);
}

.ch-frame span:nth-child(1) {
  top: 0;
  left: 0;
  border-width: 2px 0 0 2px;
}

.ch-frame span:nth-child(2) {
  top: 0;
  right: 0;
  border-width: 2px 2px 0 0;
}

.ch-frame span:nth-child(3) {
  bottom: 0;
  left: 0;
  border-width: 0 0 2px 2px;
}

.ch-frame span:nth-child(4) {
  bottom: 0;
  right: 0;
  border-width: 0 2px 2px 0;
}

/* =========================================
   CONTACT TITLE — UPDATED POSITION
========================================= */

.ch-content {
  position: absolute;

  left: 45%;
  bottom: 12%;

  transform: translateX(-50%);

  max-width: calc(100% - 32px);
  text-align: center;
}

.ch-title {
  margin: 0;

  font-size: clamp(4.5rem, 14vw, 15rem);

  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.055em;

  white-space: nowrap;

  color: var(--ch-bg);
}

.ch-mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;

  padding: 0.04em 0.07em 0.14em 0.02em;
}

.ch-letter {
  display: inline-block;
}

/* =========================================
   ANIMATIONS
========================================= */

@media (prefers-reduced-motion: no-preference) {

  .ch-scene {
    transform: translate(
      calc(var(--mx) * -22px),
      calc(var(--my) * -14px)
    );
  }

  .ch-photo {
    animation:
      ch-drift 18s ease-in-out infinite alternate;
  }

  .ch-lamp {
    animation:
      ch-breathe 5s ease-in-out infinite alternate;
  }

  .ch-land {
    animation:
      ch-survey 2.2s
      cubic-bezier(0.6, 0, 0.2, 1)
      0.4s backwards;
  }

  .ch-plot {
    opacity: 0;
    animation: ch-claim 9s ease-in-out infinite both;
  }

  .ch-pin i {
    animation: ch-drop 9s var(--d) infinite both;
  }

  .ch-pin b {
    opacity: 0;
    animation: ch-ripple 9s var(--d) infinite;
  }

  .ch-dust span {
    animation: ch-float linear infinite;
  }

  .ch-frame span {
    animation: ch-frame 1s ease-out 0.2s both;
  }

  .ch-letter {
    animation:
      ch-rise 0.9s
      cubic-bezier(0.2, 0.8, 0.2, 1)
      calc(0.3s + var(--i) * 0.06s)
      backwards,

      ch-wave 7s ease-in-out
      calc(2.4s + var(--i) * 0.09s)
      infinite;
  }
}

/* Animation keyframes */

@keyframes ch-drift {
  to {
    transform: scale(1.08) translateX(-1%);
  }
}

@keyframes ch-breathe {
  from { opacity: 0.3; }
  to { opacity: 1; }
}

@keyframes ch-survey {
  from {
    clip-path: inset(0 100% 0 0);
  }

  to {
    clip-path: inset(0 0 0 0);
  }
}

@keyframes ch-claim {
  0%, 40%, 100% {
    opacity: 0;
  }

  8%, 28% {
    opacity: 0.32;
  }
}

@keyframes ch-drop {
  0% {
    opacity: 0;
    transform: translate(30px, -30px);
  }

  7%, 30% {
    opacity: 1;
    transform: translate(0, 0);
  }

  38%, 100% {
    opacity: 0;
    transform: translate(0, 0);
  }
}

@keyframes ch-ripple {
  0%, 6% {
    opacity: 0;
    transform: scale(0.2);
  }

  10% {
    opacity: 0.9;
  }

  24%, 100% {
    opacity: 0;
    transform: scale(1.8);
  }
}

@keyframes ch-float {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }

  25% {
    opacity: 0.8;
  }

  100% {
    opacity: 0;
    transform: translate(30px, -110px);
  }
}

@keyframes ch-frame {
  from {
    opacity: 0;
    transform: scale(2.2);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes ch-rise {
  from {
    transform: translateY(120%);
  }

  to {
    transform: translateY(0);
  }
}

@keyframes ch-wave {
  0%, 22%, 100% {
    color: var(--ch-bg);
  }

  10% {
    color: var(--ch-gold);
  }
}

/* =========================================
   TABLET RESPONSIVE DESIGN
========================================= */

@media (max-width: 1024px) {

  .ch-content {
    left: 46%;
    bottom: 14%;
  }

  .ch-title {
    font-size: clamp(4.5rem, 15vw, 12rem);
  }

}

/* =========================================
   MOBILE RESPONSIVE DESIGN
========================================= */

@media (max-width: 640px) {

  .ch {
    height: 50svh;
    min-height: 340px;
    justify-content: center;
  }

  .ch-photo {
    background-position: 58% center;
  }

  .ch-shade {
    background:
      color-mix(in srgb, var(--ch-navy) 68%, transparent);
  }

  .ch-land {
    -webkit-mask-image: none;
    mask-image: none;
    opacity: 0.55;
  }

  .ch-frame {
    inset: 12px;
  }

  .ch-frame span {
    width: 26px;
    height: 26px;
  }

  .ch-content {
    left: 50%;
    bottom: 16%;
    width: calc(100% - 32px);
  }

  .ch-title {
    font-size: clamp(3rem, 18.5vw, 7rem);
  }

}
`;