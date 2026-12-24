"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { mapUrl, site } from "../site.config";
import { FacebookIcon, InstagramIcon } from "../components/Icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STATEMENT = [
  "Building Trust.",
  "Creating Possibilities.",
  "Connecting You to Your Future.",
];

const NAV = [
  ["Home", "/"],
  ["Properties", "/properties"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
];

const SOCIAL = [
  ["Instagram", site.social.instagram, InstagramIcon],
  ["Facebook", site.social.facebook, FacebookIcon],
] as const;

export default function ContactFooter() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          // Statement lights up word by word
          gsap.from("[data-word]", {
            opacity: 0.12,
            yPercent: 60,
            stagger: 0.1,
            ease: "power1.out",
            scrollTrigger: {
              trigger: "[data-statement]",
              start: "top 90%",
              end: "clamp(bottom 55%)",
              scrub: 0.8,
            },
          });

          gsap.from("[data-item]", {
            y: 36,
            opacity: 0,
            stagger: 0.07,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: "[data-columns]",
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          });

          gsap.from("[data-social]", {
            scale: 0,
            rotate: -45,
            stagger: 0.1,
            duration: 0.6,
            ease: "back.out(1.6)",
            scrollTrigger: {
              trigger: "[data-columns]",
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          });
        }
      );
    },
    { scope: root },
  );

  const link =
    "bg-gradient-to-r from-gold to-gold bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size,color] duration-500 hover:bg-[length:100%_1px] hover:text-gold";

  const heading =
    "text-xs font-semibold uppercase tracking-[0.25em] text-gold";

  return (
    <footer
      ref={root}
      className="relative overflow-hidden rounded-t-[28px] bg-navy px-5 pt-10 text-white sm:pr-24 lg:pl-8 xl:pr-8"
    >
      <div
        className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-royal-blue/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl">
        <p
          data-statement
          className="font-heading text-xl font-bold leading-snug tracking-tight sm:text-2xl lg:text-3xl"
        >
          {STATEMENT.map((line, l) => (
            <span
              key={line}
              className={`inline-block pr-2 ${
                l === 2 ? "text-gold" : ""
              }`}
            >
              {line.split(" ").map((word, i) => (
                <span key={i}>
                  <span data-word className="inline-block">
                    {word}
                  </span>{" "}
                </span>
              ))}
            </span>
          ))}
        </p>

        <div
          data-columns
          className="mt-6 grid gap-7 border-t border-white/15 pt-7 text-sm md:grid-cols-[1.4fr_.8fr_1.2fr]"
        >
          {/* Company Information */}

          <div data-item>
            <div className="flex items-center gap-3">
              {site.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={site.logo}
                  alt=""
                  className="h-10 w-10 object-contain"
                />
              ) : (
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-gold font-heading text-lg text-gold"
                  aria-hidden="true"
                >
                  {site.name[0]}
                </span>
              )}

              <span className="font-heading text-lg font-bold">
                {site.name}
              </span>
            </div>

            <p className="mt-3 max-w-sm leading-6 text-white/65">
              {site.description}
            </p>
          </div>

          {/* Navigation */}

          <nav data-item aria-label="Footer">
            <p className={heading}>Explore</p>

            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {NAV.map(([name, href]) => (
                <li key={href}>
                  <Link href={href} className={link}>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact Information */}

          <div data-item>
            <p className={heading}>Contact</p>

            <ul className="mt-3 space-y-2 text-white/85">
              <li>
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={link}
                >
                  {site.address}
                </a>
              </li>

              <li>
                <a
                  href={site.phoneHref}
                  className={link}
                >
                  {site.phoneDisplay}
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${site.email}`}
                  className={link}
                >
                  {site.email}
                </a>
              </li>
            </ul>

            {/* Instagram and Facebook */}

            <div className="mt-4 flex gap-3">
              {SOCIAL.map(([name, href, Icon]) => (
                <span
                  key={name}
                  data-social
                  className="inline-block"
                >
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={name}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 transition-all duration-300 hover:-translate-y-1.5 hover:border-gold hover:bg-gold hover:text-navy focus-visible:outline-2 focus-visible:outline-gold"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright and Legal Links */}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pb-32 pt-4 text-xs text-white/55 sm:pb-5">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>

          <p className="flex gap-6">
            <Link href="/privacy" className={link}>
              Privacy Policy
            </Link>

            <Link href="/terms" className={link}>
              Terms and Conditions
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}