"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/** Full-screen company name introduction. Calls onDone as the hero is uncovered. */
export default function HeroIntro({
  name,
  onDone,
}: {
  name: string;
  onDone: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Skip for reduced motion and for deep links such as /#listings
      if (reduced || window.location.hash) {
        onDone();
        setGone(true);
        return;
      }

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      gsap
        .timeline({
          onComplete: () => {
            document.body.style.overflow = previousOverflow;
            setGone(true);
          },
        })
        .fromTo(
          "[data-char]",
          { opacity: 0, x: 90 },
          { opacity: 1, x: 0, duration: 0.9, ease: "power3.out", stagger: 0.045 },
          0.2,
        )
        .fromTo(
          "[data-rule]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.8, ease: "power2.inOut" },
          "-=0.5",
        )
        .to("[data-name]", { x: -140, opacity: 0, duration: 0.6, ease: "power2.in" }, "+=0.5")
        .to(root.current, { xPercent: -100, duration: 1, ease: "power4.inOut" }, "-=0.2")
        .call(onDone, [], "-=0.5");

      return () => {
        document.body.style.overflow = previousOverflow;
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      data-hero-intro
      className="fixed inset-0 z-[60] flex items-center justify-center bg-navy px-5 text-center text-white motion-reduce:hidden"
    >
      <noscript>
        <style>{`[data-hero-intro]{display:none}.intro-wait *{animation-play-state:running!important}`}</style>
      </noscript>

      <div data-name>
        <p className="sr-only">{name}</p>
        <p
          aria-hidden="true"
          className="font-heading text-4xl font-medium uppercase leading-tight tracking-[0.14em] sm:text-6xl lg:text-7xl"
        >
          {name.split(" ").map((word, w) => (
            <span key={w} className="mx-[0.25em] inline-block whitespace-nowrap">
              {Array.from(word).map((char, c) => (
                <span key={c} data-char className="inline-block opacity-0">
                  {char}
                </span>
              ))}
            </span>
          ))}
        </p>
        <div
          data-rule
          className="mx-auto mt-8 h-px w-40 bg-gold"
          style={{ transform: "scaleX(0)", transformOrigin: "right" }}
        />
      </div>
    </div>
  );
}
