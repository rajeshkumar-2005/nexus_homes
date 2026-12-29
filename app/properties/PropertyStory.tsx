"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface Scene {
  /** Set for real listings: shows a "View details" button */
  id?: string;
  image: string;
  alt: string;
  kicker: string;
  title: string;
  text: string;
  facts: [string, string][];
}

const DESCRIPTION =
  "Discover exceptional properties in prime locations, where thoughtful planning meets contemporary architecture. From carefully selected residential plots to beautifully designed villas and independent houses, every property represents an opportunity to build your future.";

// Seconds each property stays on screen
const HOLD = 3;

const css = `
@keyframes show-progress { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@keyframes show-focus { from { opacity:0;filter:blur(22px);transform:scale(1.14) } to { opacity:1;filter:blur(0);transform:scale(1.06) } }
@keyframes show-drift { from { transform:scale(1) } to { transform:scale(1.07) translate(-1%,-.8%) } }
@keyframes show-rise { from { transform:translateY(115%) } to { transform:none } }
@keyframes show-fade { from { opacity:0;transform:translateY(16px) } to { opacity:1;transform:none } }
@keyframes show-line { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@keyframes show-shine { from { transform:translateX(-160%) skewX(-18deg) } to { transform:translateX(420%) skewX(-18deg) } }

.show-progress { transform-origin:left;animation:show-progress ${HOLD}s linear both }
.show-focus { animation:show-focus 1.6s cubic-bezier(.16,1,.3,1) both }
.show-drift { animation:show-drift ${HOLD + 2}s ease-out both }
.show-rise { display:inline-block;animation:show-rise 1s cubic-bezier(.16,1,.3,1) both }
.show-fade { animation:show-fade .9s cubic-bezier(.16,1,.3,1) both }
.show-line { transform-origin:left;animation:show-line 1.1s cubic-bezier(.16,1,.3,1) both }
.show-shine { animation:show-shine 1.8s .5s cubic-bezier(.4,0,.2,1) both }

.show-glass {
  border:1px solid rgba(255,255,255,.18);
  background:linear-gradient(145deg,rgba(255,255,255,.16),rgba(7,21,47,.38) 45%,rgba(7,21,47,.55));
  -webkit-backdrop-filter:blur(22px) saturate(150%);backdrop-filter:blur(22px) saturate(150%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 24px 60px rgba(7,21,47,.35);
}
/* soft light that follows the mouse across the glass */
.show-glare { background:radial-gradient(360px circle at var(--mx,20%) var(--my,0%),rgba(255,255,255,.14),transparent 65%) }

@media(prefers-reduced-motion:reduce) {
  .show-progress,.show-focus,.show-drift,.show-rise,.show-fade,.show-line { animation:none }
  .show-shine { display:none }
}
`;

const SUMMARY_FACTS = ["Price", "Land area", "Facing", "Documents"];

export default function PropertyStory({
  scenes,
  opening,
  onSelect,
  refreshKey,
}: {
  scenes: Scene[];
  opening: { src: string; alt: string };
  onSelect: (id: string) => void;
  /** Change this when content above the section changes height. */
  refreshKey?: string | number;
}) {
  const root = useRef<HTMLElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const [[active, previous], setSlide] = useState([0, -1]);
  const select = (i: number) => setSlide((now) => (now[0] === i ? now : [i, now[0]]));
  const [held, setHeld] = useState(false); // pointer is on the thumbnails
  const [inView, setInView] = useState(false);

  // Auto-advance only while the showcase is on screen
  useEffect(() => {
    const el = panels.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const art = q("[data-art]")[0];

        // The photo turns into the headline as it scrolls up the screen
        gsap
          .timeline({
            scrollTrigger: { trigger: art, start: "clamp(top 85%)", end: "clamp(center 45%)", scrub: 0.8 },
          })
          .fromTo(q("[data-cover]"), { opacity: 0 }, { opacity: 1, ease: "power1.in" }, 0)
          .fromTo(q("[data-tint]"), { opacity: 0 }, { opacity: 0.4 }, 0)
          .fromTo(q("[data-letters]"), { scale: 1.4, svgOrigin: "300 180" }, { scale: 1, ease: "power2.out" }, 0);

        gsap.fromTo(
          q("[data-word]"),
          { opacity: 0.1, y: 14 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: q("[data-copy]")[0], start: "clamp(top 90%)", end: "clamp(bottom 60%)", scrub: 0.8 },
          },
        );

        // The showcase opens from the middle, thumbnails follow
        gsap
          .timeline({
            scrollTrigger: { trigger: panels.current, start: "top 80%", toggleActions: "play none none reverse" },
          })
          .fromTo(
            q("[data-stage]"),
            { clipPath: "inset(12% 30% 12% 30% round 28px)", scale: 0.9 },
            { clipPath: "inset(0% 0% 0% 0% round 28px)", scale: 1, duration: 1.1, ease: "power4.inOut", clearProps: "clipPath,transform" },
          )
          .fromTo(
            q("[data-thumb]"),
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, stagger: 0.08, duration: 0.7, ease: "power3.out" },
            "-=0.4",
          );
      });
    },
    { scope: root },
  );

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [refreshKey]);

  const scene = scenes[active];

  return (
    <section ref={root} className="overflow-hidden bg-white px-5 py-14 sm:py-20 lg:px-8" aria-label="Plots and villas">
      <style>{css}</style>

      <div className="mx-auto max-w-6xl">
        {/* Compact story: headline and text side by side */}
        <div className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
          <h2 className="sr-only">From Vision to Reality.</h2>
          <div data-art className="relative aspect-[5/3] overflow-hidden" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={opening.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div data-tint className="absolute inset-0 bg-navy opacity-40" />
            {/* White sheet with the headline cut out of it */}
            <svg data-cover className="absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)]" viewBox="0 0 600 360">
              <mask id="headline-cut" maskUnits="userSpaceOnUse" x="-1000" y="-1000" width="2600" height="2400">
                <rect x="-1000" y="-1000" width="2600" height="2400" fill="white" />
                <g data-letters className="font-heading font-bold" fill="black" fontSize="108">
                  <text x="10" y="155" textLength="580" lengthAdjust="spacingAndGlyphs">From Vision</text>
                  <text x="10" y="275" textLength="510" lengthAdjust="spacingAndGlyphs">to Reality.</text>
                </g>
              </mask>
              <rect x="-1000" y="-1000" width="2600" height="2400" fill="white" mask="url(#headline-cut)" />
            </svg>
          </div>

          <div data-copy>
            <h3 className="font-heading text-xl font-semibold tracking-tight text-navy sm:text-2xl">
              Designed for Living. Created for Generations.
            </h3>
            <p className="mt-3 text-sm leading-7 text-foreground sm:text-base">
              {DESCRIPTION.split(" ").map((word, i) => (
                <span key={i}>
                  <span data-word className="inline-block">{word}</span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* Glass property showcase */}
        <div ref={panels} className="mt-10">
          <div
            data-stage
            className="relative h-[720px] overflow-hidden rounded-[28px] bg-navy text-white shadow-[0_40px_90px_rgba(7,21,47,.28)] lg:h-[600px]"
          >
            {/* The new photo comes into focus over the previous one */}
            {previous >= 0 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={scenes[previous].image} alt="" className="absolute inset-0 h-full w-full scale-[1.06] object-cover" />
            )}
            <div key={active} className="show-focus absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={scene.image} alt={scene.alt} className="show-drift h-full w-full object-cover" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-navy/20" />

            {/* Counter */}
            <p className="show-glass absolute right-4 top-4 rounded-full px-5 py-2 font-heading text-sm tracking-[0.2em] lg:right-6 lg:top-6">
              <span className="text-gold">{String(active + 1).padStart(2, "0")}</span>
              <span className="text-white/60"> / {String(scenes.length).padStart(2, "0")}</span>
            </p>

            {/* Details on frosted glass */}
            <div
              className="show-glass absolute inset-x-3 bottom-[104px] overflow-hidden rounded-3xl lg:bottom-6 lg:left-6 lg:right-auto lg:top-6 lg:w-[430px]"
              onPointerMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
              }}
            >
              <div className="show-glare pointer-events-none absolute inset-0" />
              <div key={`shine-${active}`} className="show-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              <div key={`info-${active}`} className="relative flex h-full flex-col justify-center p-5 lg:p-9">
                <p className="show-fade flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
                  <span className="show-line h-px w-8 bg-gold" />
                  {scene.kicker}
                </p>

                <h3 aria-label={scene.title} className="mt-3 font-heading text-2xl font-medium leading-tight tracking-tight lg:mt-5 lg:text-4xl">
                  {scene.title.split(" ").map((word, w) => (
                    <span key={w} aria-hidden="true">
                      <span className="inline-block overflow-hidden pb-1 align-bottom">
                        <span className="show-rise" style={{ animationDelay: `${200 + w * 90}ms` }}>
                          {word}
                        </span>
                      </span>{" "}
                    </span>
                  ))}
                </h3>

                {scene.facts.length > 0 ? (
                  <dl className="mt-3 lg:mt-6">
                    {scene.facts
                      .filter(([key]) => SUMMARY_FACTS.includes(key))
                      .map(([key, value], n) => (
                        <div key={key} className="relative flex items-baseline justify-between gap-4 py-2 lg:py-3">
                          <span className="show-line absolute inset-x-0 top-0 h-px bg-white/20" style={{ animationDelay: `${450 + n * 100}ms` }} />
                          <dt className="show-fade text-[11px] uppercase tracking-[0.2em] text-white/60" style={{ animationDelay: `${500 + n * 100}ms` }}>
                            {key}
                          </dt>
                          <dd className="show-fade text-right font-heading text-sm font-medium lg:text-base" style={{ animationDelay: `${560 + n * 100}ms` }}>
                            {value}
                          </dd>
                        </div>
                      ))}
                  </dl>
                ) : (
                  <p className="show-fade mt-4 text-sm font-light leading-7 text-white/85 lg:text-base" style={{ animationDelay: "550ms" }}>
                    {scene.text}
                  </p>
                )}

                {scene.id && (
                  <div className="show-fade mt-3 lg:mt-6" style={{ animationDelay: "900ms" }}>
                    <button
                      type="button"
                      onClick={() => onSelect(scene.id!)}
                      className="group inline-flex items-center gap-4 rounded-full bg-white py-1.5 pl-6 pr-1.5 text-sm font-semibold text-navy transition-colors duration-500 hover:bg-gold"
                    >
                      View details
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white transition-transform duration-500 group-hover:-rotate-45">
                        →
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Glass dock of thumbnails, the gold line shows time left */}
            <div
              className="show-glass absolute inset-x-3 bottom-3 grid grid-cols-5 gap-2 rounded-2xl p-2 lg:bottom-6 lg:left-[478px] lg:right-6 lg:gap-3 lg:p-3"
              onMouseEnter={() => setHeld(true)}
              onMouseLeave={() => setHeld(false)}
            >
              {scenes.map((item, i) => (
                <button
                  key={item.title}
                  data-thumb
                  type="button"
                  onClick={() => select(i)}
                  aria-pressed={i === active}
                  aria-label={item.title}
                  className="group"
                >
                  <span
                    className={`block h-14 overflow-hidden rounded-xl transition-opacity duration-500 lg:h-16 ${
                      i === active ? "opacity-100" : "opacity-50 group-hover:opacity-90"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt="" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                  </span>
                  <span className="mt-2 block h-0.5 overflow-hidden rounded bg-white/25">
                    {i === active && (
                      <span
                        className="show-progress block h-full bg-gold"
                        style={{ animationPlayState: held || !inView ? "paused" : "running" }}
                        onAnimationEnd={() => select((i + 1) % scenes.length)}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
