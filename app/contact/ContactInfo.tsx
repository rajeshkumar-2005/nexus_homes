"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { mapUrl, site } from "../site.config";
import { MailIcon, PhoneIcon, PinIcon } from "../components/Icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const BLOCKS = [
  { title: "Visit Us", text: "Come in and talk through your plans with our team.", value: site.address, href: mapUrl, action: "Open map", Icon: PinIcon, from: { x: -80, y: 0 } },
  { title: "Call Us", text: "Speak to someone who knows our properties.", value: site.phoneDisplay, href: site.phoneHref, action: "Call now", Icon: PhoneIcon, from: { x: 0, y: 90 } },
  { title: "Contact Us", text: "Write to us and we’ll reply with the details you need.", value: site.email, href: `mailto:${site.email}`, action: "Send email", Icon: MailIcon, from: { x: 80, y: 0 } },
];

export default function ContactInfo() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-block]").forEach((block, i) => {
          const q = gsap.utils.selector(block);
          gsap
            .timeline({
              delay: i * 0.15,
              scrollTrigger: { trigger: block, start: "top 82%", toggleActions: "play none none reverse" },
            })
            .from(block, { x: BLOCKS[i].from.x, y: BLOCKS[i].from.y, opacity: 0, duration: 1, ease: "power3.out" })
            .from(q("[data-divider]"), { scaleY: 0, duration: 0.9, ease: "power2.inOut" }, 0)
            .fromTo(q("[data-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, 0.2)
            .from(q("[data-mask]"), { yPercent: 110, duration: 0.8, ease: "power4.out" }, 0.4)
            .from(q("[data-soft]"), { opacity: 0, y: 18, filter: "blur(6px)", stagger: 0.12, duration: 0.7 }, 0.55);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-5 py-24 sm:py-32 lg:px-8" aria-label="Contact details">
      <div className="absolute left-1/2 top-0 h-72 w-[60%] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl gap-6 md:grid-cols-3 md:gap-0">
        {BLOCKS.map(({ title, text, value, href, action, Icon }, i) => (
          <div key={title} data-block className="relative">
            {i > 0 && <span data-divider aria-hidden="true" className="absolute left-0 top-[10%] hidden h-[80%] w-px bg-border md:block" />}
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="group relative mx-0 flex h-full flex-col items-center overflow-hidden rounded-3xl px-6 py-10 text-center transition-[transform,background-color,box-shadow] duration-500 hover:-translate-y-2 hover:bg-white hover:shadow-[0_30px_60px_rgba(7,21,47,.12)] focus-visible:outline-2 focus-visible:outline-gold md:mx-3"
            >
              <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" />
              <span className="flex h-24 w-24 items-center justify-center rounded-full border border-gold/40 text-royal-blue transition-colors duration-500 group-hover:border-navy group-hover:bg-navy group-hover:text-gold">
                <Icon className="h-11 w-11 transition-transform duration-500 group-hover:scale-110" />
              </span>
              <span className="mt-7 block overflow-hidden">
                <span data-mask role="heading" aria-level={2} className="block font-heading text-2xl font-bold uppercase tracking-[0.18em] text-navy">
                  {title}
                </span>
              </span>
              <span data-soft className="mt-3 block max-w-[16rem] leading-7 text-muted">{text}</span>
              <span data-soft className="mt-5 block break-all font-heading text-lg font-semibold text-foreground">{value}</span>
              <span data-soft className="mt-4 block text-sm font-semibold text-royal-blue">
                {action} <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">→</span>
              </span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
