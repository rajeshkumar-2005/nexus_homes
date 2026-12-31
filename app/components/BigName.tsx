"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { Outfit } from "next/font/google";
import s from "./Footer.module.css";

const outfit = Outfit({ subsets: ["latin"], weight: "800" });

export default function BigName({ text }: { text: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const word = el.firstElementChild as HTMLElement;

    /* Scale the font so the name exactly fills the width */
    const fit = () => {
      word.style.fontSize = "100px";
      word.style.fontSize = `${(el.clientWidth / word.offsetWidth) * 100}px`;
    };
    const resize = new ResizeObserver(fit);
    resize.observe(el);
    document.fonts.ready.then(fit);

    /* Letters rise each time the name comes into view */
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.3) el.dataset.on = "true";
        else if (!entry.isIntersecting) el.dataset.on = "false";
      },
      { threshold: [0, 0.3] }
    );
    seen.observe(el);

    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, [text]);

  return (
    <div ref={box} className={s.wordmark} data-on="false" role="img" aria-label={text}>
      <span className={`${s.word} ${outfit.className}`} aria-hidden="true">
        {Array.from(text).map((letter, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </span>
    </div>
  );
}
