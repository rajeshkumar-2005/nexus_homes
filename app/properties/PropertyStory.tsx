"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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
const HOLD = 6;

const css = `
@keyframes show-progress { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@keyframes show-focus { from { opacity:0;filter:blur(22px);transform:scale(1.14) } to { opacity:1;filter:blur(0);transform:scale(1.06) } }
@keyframes show-drift { from { transform:scale(1) } to { transform:scale(1.07) translate(-1%,-.8%) } }
@keyframes show-rise { from { transform:translateY(115%) } to { transform:none } }
@keyframes show-fade { from { opacity:0;transform:translateY(16px) } to { opacity:1;transform:none } }
@keyframes show-line { from { transform:scaleX(0) } to { transform:scaleX(1) } }
@property --beam { syntax:"<angle>"; initial-value:0deg; inherits:false }
@keyframes show-beam { to { --beam:360deg } }
@keyframes show-grow { from { clip-path:var(--from) } to { clip-path:inset(0px 0px 0px 0px round 0px) } }
@keyframes show-letter { from { opacity:0;transform:translateY(100%) rotateX(-70deg);filter:blur(10px) } to { opacity:1;transform:none;filter:blur(0) } }
@keyframes show-float { 0%,100% { translate:0 0 } 50% { translate:0 -12px } }
@keyframes show-aurora { 0% { transform:translate(0,0) scale(1) } 50% { transform:translate(30%,20%) scale(1.35) } 100% { transform:translate(-10%,35%) scale(.9) } }
@keyframes show-shine { from { transform:translateX(-160%) skewX(-18deg) } to { transform:translateX(420%) skewX(-18deg) } }

.show-grow { animation:show-grow 1.35s cubic-bezier(.83,0,.17,1) both }
.show-letter { display:inline-block;transform-origin:bottom;animation:show-letter .9s cubic-bezier(.16,1,.3,1) both }
.show-float { animation:show-float 6s ease-in-out infinite }
.show-aurora { animation:show-aurora 14s ease-in-out infinite alternate;mix-blend-mode:screen }
/* a gold light travelling around the glass edge */
.show-beam {
  padding:1.5px;pointer-events:none;
  background:conic-gradient(from var(--beam),transparent 0 70%,#d4a64a 85%,#fff 90%,transparent 100%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
  mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;
  animation:show-beam 5s linear infinite
}
/* layers move by different amounts with the mouse, which gives depth */
.show-back { transform:translate(calc(var(--px,0) * -28px),calc(var(--py,0) * -28px));transition:transform .6s cubic-bezier(.2,.8,.2,1) }
.show-front { transform:translate(calc(var(--px,0) * 14px),calc(var(--py,0) * 14px));transition:transform .6s cubic-bezier(.2,.8,.2,1) }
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
  .show-progress,.show-grow,.show-drift,.show-letter,.show-fade,.show-line,.show-float,.show-aurora,.show-beam { animation:none }
  .show-back,.show-front { transform:none }
  .show-shine { display:none }
}
`;

const SUMMARY_FACTS = ["Price", "Land area", "Facing", "Documents"];

/** Counts the first number in a value up from zero, e.g. "₹ 28 Lakhs". */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const found = value.match(/\d[\d,]*/);
    if (!el || !found || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = Number(found[0].replace(/,/g, ""));
    const counter = { n: 0 };
    const tween = gsap.to(counter, {
      n: target,
      duration: 1.6,
      delay: 0.5,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = value.replace(found[0], Math.round(counter.n).toLocaleString("en-IN"));
      },
    });
    return () => {
      tween.kill();
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}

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
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const [{ active, previous, from }, setSlide] = useState({
    active: 0,
    previous: -1,
    from: "inset(32% 32% 32% 32% round 24px)",
  });

  const select = (i: number) => {
    if (i === active) return;
    let origin = "inset(32% 32% 32% 32% round 24px)";
    const thumb = thumbs.current[i]?.getBoundingClientRect();
    const stageBox = panels.current?.querySelector("[data-stage]")?.getBoundingClientRect();
    if (thumb && stageBox) {
      const bleed = 16; // the photo layer is slightly larger than the showcase
      origin = `inset(${thumb.top - stageBox.top + bleed}px ${stageBox.right - thumb.right + bleed}px ${
        stageBox.bottom - thumb.bottom + bleed
      }px ${thumb.left - stageBox.left + bleed}px round 14px)`;
    }
    setSlide({ active: i, previous: active, from: origin });
  };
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

        // The showcase widens to full size as you scroll to it
        gsap.fromTo(
          q("[data-stage]"),
          { clipPath: "inset(10% 16% 10% 16% round 60px)", scale: 0.9 },
          {
            clipPath: "inset(0% 0% 0% 0% round 28px)",
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: panels.current, start: "clamp(top 95%)", end: "clamp(top 30%)", scrub: 0.8 },
          },
        );
        gsap.fromTo(
          q("[data-thumb]"),
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.09,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: panels.current, start: "top 55%", toggleActions: "play none none reverse" },
          },
        );
      });
    },
    { scope: root },
  );

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [refreshKey]);

  const scene = scenes[active];
  const price = scene.facts.find(([key]) => key === "Price")?.[1];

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
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const box = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--px", String((e.clientX - box.left) / box.width - 0.5));
              e.currentTarget.style.setProperty("--py", String((e.clientY - box.top) / box.height - 0.5));
            }}
            onPointerLeave={(e) => {
              e.currentTarget.style.setProperty("--px", "0");
              e.currentTarget.style.setProperty("--py", "0");
            }}
            className="relative h-[720px] overflow-hidden rounded-[28px] bg-navy text-white shadow-[0_40px_90px_rgba(7,21,47,.28)] lg:h-[600px]"
          >
            {/* The next photo grows out of its thumbnail */}
            <div className="show-back absolute -inset-4">
              {previous >= 0 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={scenes[previous].image} alt="" className="absolute inset-0 h-full w-full scale-[1.06] object-cover" />
              )}
              <div key={active} className="show-grow absolute inset-0" style={{ "--from": from } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={scene.image} alt={scene.alt} className="show-drift h-full w-full object-cover" />
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-navy/20" />

            {/* Slow coloured light */}
            <div aria-hidden="true" className="show-aurora pointer-events-none absolute -left-20 -top-24 h-96 w-96 rounded-full bg-gold/35 blur-3xl" />
            <div aria-hidden="true" className="show-aurora pointer-events-none absolute -bottom-32 right-10 h-[28rem] w-[28rem] rounded-full bg-royal-blue/60 blur-3xl" style={{ animationDelay: "-7s" }} />

            {/* Floating price card */}
            {price && (
              <div className="show-front absolute right-6 top-24 hidden lg:block">
                <div className="show-float">
                  <div key={`price-${active}`} className="show-fade" style={{ animationDelay: "700ms" }}>
                    <div className="show-glass relative rounded-3xl px-7 py-5">
                      <div className="show-beam absolute inset-0 rounded-3xl" />
                      <p className="text-[10px] uppercase tracking-[0.3em] text-white/60">Price</p>
                      <p className="mt-1 font-heading text-3xl font-medium">
                        <CountUp value={price} />
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Counter */}
            <p className="show-glass absolute right-4 top-4 rounded-full px-5 py-2 font-heading text-sm tracking-[0.2em] lg:right-6 lg:top-6">
              <span className="text-gold">{String(active + 1).padStart(2, "0")}</span>
              <span className="text-white/60"> / {String(scenes.length).padStart(2, "0")}</span>
            </p>

            {/* Details on frosted glass */}
            <div
              className="show-front show-glass absolute inset-x-3 bottom-[104px] overflow-hidden rounded-3xl lg:bottom-6 lg:left-6 lg:right-auto lg:top-6 lg:w-[430px]"
              onPointerMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
              }}
            >
              <div className="show-beam absolute inset-0 rounded-3xl" />
              <div className="show-glare pointer-events-none absolute inset-0" />
              <div key={`shine-${active}`} className="show-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />

              <div key={`info-${active}`} className="relative flex h-full flex-col justify-center p-5 lg:p-9">
                <p className="show-fade flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-gold">
                  <span className="show-line h-px w-8 bg-gold" />
                  {scene.kicker}
                </p>

                <h3 aria-label={scene.title} className="mt-3 font-heading text-2xl font-medium leading-tight tracking-tight lg:mt-5 lg:text-4xl">
                  {scene.title.split(" ").map((word, w, words) => {
                    const before = words.slice(0, w).join("").length;
                    return (
                      <span key={w} aria-hidden="true">
                        <span className="inline-block whitespace-nowrap">
                          {Array.from(word).map((char, c) => (
                            <span key={c} className="show-letter" style={{ animationDelay: `${350 + (before + c) * 30}ms` }}>
                              {char}
                            </span>
                          ))}
                        </span>{" "}
                      </span>
                    );
                  })}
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
                            {key === "Price" || key === "Land area" ? <CountUp value={value} /> : value}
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
                  ref={(el) => {
                    thumbs.current[i] = el;
                  }}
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
