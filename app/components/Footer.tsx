"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { mapUrl, site } from "../site.config";
import BigName from "./BigName";
import { FacebookIcon, InstagramIcon } from "./Icons";
import s from "./Footer.module.css";

const NAV = [["Home", "/"], ["About Us", "/about"], ["Properties", "/properties"], ["Contact", "/contact"]];
const TYPES = ["Residential Plots", "Commercial Plots", "Luxury Villas", "Agricultural Land", "Farmhouses"]
  .map((t) => [t, "/properties#listings"]);

const ICONS = {
  phone: "M6 3h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z",
  mail: "M3 5h18v14H3ZM3 7l9 6 9-6",
  pin: "M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12Zm0-9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
};

type IconName = keyof typeof ICONS;

const Icon = ({ name }: { name: IconName }) => (
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

const Heading = ({ title }: { title: string }) => (
  <h2 className={s.heading}>{title}</h2>
);

const Dot = ({ icon }: { icon: IconName }) => (
  <span className={s.dot}><Icon name={icon} /></span>
);

export default function Footer() {
  const upper = useRef<HTMLDivElement>(null);

  /* Slide the four groups up the first time they are seen */
  useEffect(() => {
    const el = upper.current!;
    el.dataset.show = "false";
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.dataset.show = "true";
        seen.disconnect();
      }
    }, { threshold: 0.15 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <footer className={s.footer}>
      <div ref={upper} className={s.upper}>
        <div className={s.info}>
          <nav aria-label="Explore">
            <Heading title="Explore" />
            <ul className={s.list}>
              {NAV.map(([name, href]) => (
                <li key={name}><Link href={href}>{name}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Properties">
            <Heading title="Properties" />
            <ul className={s.list}>
              {TYPES.map(([name, href]) => (
                <li key={name}><Link href={href}>{name}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <Heading title="Contact" />
            <a href={site.phoneHref} className={`${s.row} ${s.phone}`}>
              <Dot icon="phone" />{site.phoneDisplay}
            </a>
            <a href={`mailto:${site.email}`} className={s.row}>
              <Dot icon="mail" />{site.email}
            </a>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className={s.row}>
              <Dot icon="pin" />{site.address}
            </a>
          </div>

          <div>
            <Heading title="Follow us" />
            <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className={s.row}>
              <span className={s.dot}><InstagramIcon className="h-4 w-4" /></span>Instagram
            </a>
            <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className={s.row}>
              <span className={s.dot}><FacebookIcon className="h-4 w-4" /></span>Facebook
            </a>
            <Link href="/contact" className={s.button}>
              Get in touch <b aria-hidden="true">↗</b>
            </Link>
          </div>
        </div>
      </div>

      <div className={s.bottom}>
        <p suppressHydrationWarning>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <div>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms and Conditions</Link>
        </div>
      </div>

      <BigName text="Nexus Homes" />
    </footer>
  );
}
