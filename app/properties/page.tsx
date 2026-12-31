"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PropertyJourney from "./PropertyJourney";

gsap.registerPlugin(ScrollTrigger);

/* =====================================================
   TYPES
===================================================== */

type Status = "Available" | "Sold" | "Under development";
type Facing = "East" | "West" | "North" | "South";
type Category = "Residential" | "Commercial" | "Farmhouse";

interface Property {
  id: string;
  name: string;
  location: string;
  address: string;
  category: Category;
  status: Status;
  facing: Facing;
  sqft: number;
  dimensions: string;
  priceLakhs: number;
  road: string;
  image: string;
  gallery: string[];
  legal: string[];
  amenities: string[];
  nearby: {
    name: string;
    distance: string;
  }[];
  description: string;
  builtUpSqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  features?: string[];
}

/* =====================================================
   PROPERTY IMAGES
===================================================== */

const PHOTOS = [
  "photo-1773299567657-a4bf83503ce5",
  "photo-1747854805840-9be7d5e360e6",
  "photo-1774697443203-0f54409d1613",
  "photo-1777268209440-296c2bb6facf",
  "photo-1782332317959-287a6cc4613a",
  "photo-1764222233275-87dc016c11dc",
  "photo-1773215023063-e662ea91a69c",
  "Paddy Fields Thanjavur.jpg",
  "photo-1613490493576-7fde63acd811",
  "photo-1512917774080-9991f1c4c750",
  "Rice Paddy Fields in Tamil Nadu.jpg",
  "Field at Uthirameroor Kancheepuram district tamil nadu.jpg",
];

const photo = (i: number, width = 1600) => {
  const name = PHOTOS[i];

  return name.startsWith("photo-")
    ? `https://images.unsplash.com/${name}?auto=format&fit=crop&w=${width}&q=80`
    : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=${width}`;
};

/* =====================================================
   PROPERTY DATA
===================================================== */

const PROPERTIES: Property[] = [
  {
    id: "P-001",
    name: "Green Valley Layout, Plot 12",
    location: "Area name, Madurai",
    address: "Full address, Madurai, Tamil Nadu",
    category: "Residential",
    status: "Available",
    facing: "East",
    sqft: 1200,
    dimensions: "30 × 40 ft",
    priceLakhs: 28,
    road: "30 ft road · Main road connectivity",
    image: photo(0),
    gallery: [
      photo(0),
      photo(1),
      photo(2),
      photo(3),
    ],
    legal: [
      "Patta",
      "EC",
      "DTCP Approved",
      "RERA",
    ],
    amenities: [
      "Schools",
      "Colleges",
      "Hospitals",
      "Transport",
      "Shopping",
    ],
    nearby: [
      { name: "Schools", distance: "0.8 km" },
      { name: "Colleges", distance: "2.0 km" },
      { name: "Hospitals", distance: "1.5 km" },
      { name: "Bus stops", distance: "0.5 km" },
      { name: "Shopping centres", distance: "1.2 km" },
    ],
    description:
      "Corner-ready residential plot in a gated layout with well-planned roads, drainage facilities, street lights and convenient access to nearby infrastructure.",
  },

  {
    id: "P-002",
    name: "Highway Square, Commercial Plot 03",
    location: "Area name, Madurai",
    address: "Main Road, Madurai, Tamil Nadu",
    category: "Commercial",
    status: "Under development",
    facing: "South",
    sqft: 2400,
    dimensions: "40 × 60 ft",
    priceLakhs: 85,
    road: "60 ft main road frontage",
    image: photo(6),
    gallery: [
      photo(6),
      photo(5),
      photo(4),
      photo(1),
    ],
    legal: [
      "Patta",
      "EC",
      "Commercial Approval",
    ],
    amenities: [
      "Markets",
      "Banks",
      "Hospitals",
      "Transport",
      "Shopping",
    ],
    nearby: [
      { name: "Schools", distance: "1.5 km" },
      { name: "Colleges", distance: "2.5 km" },
      { name: "Hospitals", distance: "1.0 km" },
      { name: "Bus stops", distance: "0.2 km" },
      { name: "Shopping centres", distance: "0.3 km" },
    ],
    description:
      "A strategically located commercial plot with main-road frontage, suitable for showrooms, clinics, retail outlets and office developments.",
  },

  {
    id: "P-003",
    name: "Palm Retreat Farmhouse",
    location: "Area name, Madurai district",
    address: "Village Road, Madurai District, Tamil Nadu",
    category: "Farmhouse",
    status: "Available",
    facing: "North",
    sqft: 43560,
    dimensions: "1 acre",
    priceLakhs: 42,
    road: "20 ft village road",
    image: "/images/farmhouse.jpg",
    gallery: [
      "/images/farmhouse.jpg",
    ],
    legal: [
      "Patta",
      "EC",
      "Clear Title",
    ],
    amenities: [
      "Borewell",
      "Canal",
      "Highway",
      "Transport",
    ],
    nearby: [
      { name: "Schools", distance: "3.0 km" },
      { name: "Colleges", distance: "5.0 km" },
      { name: "Hospitals", distance: "4.0 km" },
      { name: "Bus stops", distance: "1.0 km" },
      { name: "Shopping centres", distance: "3.5 km" },
    ],
    description:
      "Discover a peaceful countryside retreat with spacious open surroundings and one acre of land.",
  },
];

const STATUSES: Status[] = [
  "Available",
  "Under development",
  "Sold",
];

const FACINGS: Facing[] = [
  "East",
  "West",
  "North",
  "South",
];

const CATEGORIES: Category[] = [
  "Residential",
  "Commercial",
  "Farmhouse",
];

const WHATSAPP = "919344074444";

const rate = (p: Property) =>
  Math.round((p.priceLakhs * 100000) / p.sqft);

const money = (lakhs: number) =>
  `₹ ${lakhs} Lakhs`;

/* =====================================================
   CINEMATIC SHOWCASE CSS
===================================================== */

const css = `
@keyframes nx-pop {
  from {
    opacity: 0;
    transform: translateY(16px) scale(.96);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.anim-pop {
  animation: nx-pop .35s cubic-bezier(.2,.7,.2,1) both;
}

/* Default accessible document layout */

.nx-showcase {
  position: relative;
  width: 100%;
  overflow: visible;
  overflow-anchor: none;
}

.nx-story-stage {
  position: relative;
  width: 100%;
  isolation: isolate;
  background: #07152f;
}

.nx-story-panel {
  position: relative;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
}

.nx-story-media {
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.nx-story-photo {
  position: absolute;
  inset: 0;
  transform-origin: center;
}

.nx-story-grid-line {
  transform-origin: top;
}

.nx-story-rule {
  transform-origin: left;
}

.nx-story-action-arrow {
  display: inline-block;
  transition: transform .35s cubic-bezier(.2,.8,.2,1);
}

.nx-story-action:hover .nx-story-action-arrow {
  transform: translate(4px,-4px);
}

/* =====================================================
   SINGLE PINNED CINEMATIC STAGE
===================================================== */

.nx-showcase[data-live="true"] .nx-story-stage {
  position: sticky;
  top: var(--nx-pin-top, 0px);

  display: grid;
  grid-template-columns: minmax(0, 1fr);

  min-height: 100svh;

  overflow: hidden;
  isolation: isolate;
}

.nx-showcase[data-live="true"] .nx-story-panel {
  position: relative;

  grid-area: 1 / 1;

  min-width: 0;
  min-height: 100svh;

  align-self: stretch;

  overflow: hidden;
}

.nx-showcase[data-live="true"]
.nx-story-panel:not(:first-child) {
  visibility: hidden;
}

.nx-showcase[data-live="true"] .nx-panel-layout {
  min-height: 100svh;
  height: 100%;

  display: flex;
  flex-direction: column;
}

.nx-showcase[data-live="true"] .nx-panel-body {
  flex: 1;
  align-content: center;
}

.nx-showcase[data-live="true"] .nx-story-photo {
  will-change: transform;
}

.nx-showcase[data-live="true"] .nx-story-panel {
  will-change: clip-path;
}

/* Short desktop and laptop displays */

@media (min-width: 900px) and (max-height: 800px) {

  .nx-showcase[data-live="true"] .nx-panel-layout {
    padding-top: 18px;
    padding-bottom: 18px;
  }

  .nx-showcase[data-live="true"] .nx-panel-body {
    padding-top: 18px;
    padding-bottom: 18px;
    gap: 32px;
  }

  .nx-showcase[data-live="true"] .nx-story-media {
    height: 48svh;
    min-height: 230px;
    aspect-ratio: auto;
  }

  .nx-showcase[data-live="true"] .nx-story-title {
    font-size: clamp(1.8rem, 3vw, 3rem);
  }

  .nx-showcase[data-live="true"] .nx-story-description {
    margin-top: 10px;
    font-size: 14px;
    line-height: 1.5;
  }

  .nx-showcase[data-live="true"] .nx-story-price {
    font-size: 2.4rem;
  }

  .nx-showcase[data-live="true"] .nx-story-spec {
    padding-top: 8px;
    padding-bottom: 8px;
  }

  .nx-showcase[data-live="true"] .nx-story-spacing {
    margin-top: 12px;
  }
}

/* Reduced motion */

@media (prefers-reduced-motion: reduce) {

  .anim-pop {
    animation: none;
  }

  .nx-story-action-arrow {
    transition: none;
  }
}
`;

/* =====================================================
   REVEAL COMPONENT
===================================================== */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.12) {
          setShow(true);
        } else if (!entry.isIntersecting) {
          setShow(false);
        }
      },
      {
        threshold: [0, 0.12],
      },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
      }}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        show
          ? "translate-y-0 opacity-100"
          : "translate-y-8 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* =====================================================
   IMAGE COMPONENT
===================================================== */

function Img({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-navy ${className}`}
      >
        <span className="px-4 text-center text-sm text-white/70">
          Property image unavailable
        </span>
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/* =====================================================
   FILTER CHIP
===================================================== */

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        active
          ? "border-gold bg-gold text-navy"
          : "border-border bg-white text-foreground hover:border-gold"
      }`}
    >
      {children}
    </button>
  );
}

const statusStyle: Record<Status, string> = {
  Available: "bg-gold text-navy",
  "Under development": "bg-royal-blue text-white",
  Sold: "bg-white/90 text-muted",
};

/* =====================================================
   PAGE SCROLL PROGRESS
===================================================== */

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const max =
        document.documentElement.scrollHeight -
        window.innerHeight;

      if (bar.current) {
        bar.current.style.transform = `scaleX(${
          max > 0 ? window.scrollY / max : 0
        })`;
      }
    };

    update();

    window.addEventListener("scroll", update, {
      passive: true,
    });

    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-gold"
      style={{
        transform: "scaleX(0)",
      }}
    />
  );
}

/* =====================================================
   PROPERTY MAP
===================================================== */

function PropertyMap({
  nearby = false,
}: {
  nearby?: boolean;
}) {
  const [view, setView] = useState<"Map" | "Satellite">("Map");

  return (
    <div
      className={`relative isolate overflow-hidden rounded-[28px] ${
        nearby ? "aspect-[4/3]" : "aspect-[16/8]"
      } ${
        view === "Satellite"
          ? "bg-[#64735f]"
          : "bg-[#e9eaf0]"
      }`}
    >
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          view === "Satellite"
            ? "opacity-40"
            : "opacity-100"
        }`}
        style={{
          backgroundImage:
            view === "Satellite"
              ? "repeating-linear-gradient(35deg, #64735f 0px, #64735f 25px, #7d896e 26px, #7d896e 45px)"
              : "linear-gradient(45deg, transparent 48%, #d9dce3 49%, #d9dce3 51%, transparent 52%)",
          backgroundSize: "70px 70px",
        }}
      />

      <div className="absolute left-[-10%] top-[46%] h-8 w-[120%] rotate-[-8deg] rounded-full bg-white shadow-sm" />

      <div className="absolute left-[25%] top-[-30%] h-[160%] w-8 rotate-[13deg] rounded-full bg-white shadow-sm" />

      <div className="absolute right-[25%] top-[-30%] h-[160%] w-7 rotate-[-10deg] rounded-full bg-white shadow-sm" />

      <div className="absolute left-1/2 top-1/2 flex aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-dashed border-gold bg-gold/20">

        <div className="absolute left-[12%] top-[15%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute right-[12%] top-[15%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute bottom-[15%] left-[12%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute bottom-[15%] right-[12%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy ring-[7px] ring-white shadow-lg">
          <div className="h-2 w-2 rounded-full bg-gold" />
        </div>
      </div>

      <div className="absolute left-4 top-4 z-10 flex gap-2">
        {(["Map", "Satellite"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            className={`rounded-full px-4 py-2 text-xs font-bold shadow-md transition-all ${
              view === v
                ? "bg-gold text-navy"
                : "bg-white text-navy hover:bg-background"
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-navy shadow">
        {nearby ? "Nearby radius" : "Property location"}
      </div>
    </div>
  );
}

/* =====================================================
   PROPERTY GALLERY
===================================================== */

function PropertyGallery({
  property,
}: {
  property: Property;
}) {
  const [selected, setSelected] = useState(0);
  const [videoSelected, setVideoSelected] = useState(false);

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-gradient-to-br from-royal-blue/20 to-navy/20">

        {videoSelected ? (
          <div className="flex h-full flex-col items-center justify-center bg-navy text-white">

            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold text-2xl text-navy">
              ▶
            </span>

            <p className="mt-4 font-heading text-xl font-bold">
              Video walkthrough
            </p>

            <p className="mt-2 text-sm text-white/60">
              Video preview will be available soon.
            </p>

            <button
              onClick={() => setVideoSelected(false)}
              className="mt-4 rounded-lg border border-white/30 px-4 py-2 text-sm"
            >
              Back to photos
            </button>
          </div>
        ) : (
          <Img
            key={property.gallery[selected]}
            src={property.gallery[selected]}
            alt={property.name}
            eager
            className="h-full w-full object-cover"
          />
        )}

        {!videoSelected && (
          <div className="absolute bottom-4 left-4 rounded-full bg-navy/80 px-4 py-2 text-xs font-semibold text-white">
            {selected + 1} / {property.gallery.length} Photos
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">

        {property.gallery.slice(0, 3).map((image, i) => (
          <button
            key={`${image}-${i}`}
            onClick={() => {
              setSelected(i);
              setVideoSelected(false);
            }}
            className={`relative aspect-square overflow-hidden rounded-[18px] border-2 transition-all ${
              selected === i && !videoSelected
                ? "border-gold"
                : "border-transparent"
            }`}
          >
            <Img
              src={image}
              alt={`Property photo ${i + 1}`}
              className="h-full w-full object-cover"
            />

            <span className="absolute bottom-2 left-2 rounded-full bg-navy/75 px-2 py-1 text-[10px] font-semibold text-white">
              Photo
            </span>
          </button>
        ))}

        <button
          onClick={() => setVideoSelected(true)}
          className="relative flex aspect-square flex-col items-center justify-center rounded-[18px] bg-navy text-white transition-colors hover:bg-royal-blue"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-navy">
            ▶
          </span>

          <span className="mt-2 text-xs font-bold">
            Video
          </span>
        </button>
      </div>
    </div>
  );
}

/* =====================================================
   PROPERTY INFORMATION
===================================================== */

function PropertyInformation({
  property,
}: {
  property: Property;
}) {
  const rows = [
    [
      "Property",
      `${property.name} · ID ${property.id} · ${property.category}`,
    ],
    [
      "Total area",
      `${property.sqft.toLocaleString("en-IN")} sq.ft · ${property.dimensions}`,
    ],
    [
      "Price",
      `${money(property.priceLakhs)} · ₹ ${rate(property).toLocaleString("en-IN")} / sq.ft`,
    ],
    ["Address", property.address],
    ["Facing", property.facing],
    ["Road access", property.road],
  ];

  const actionLink =
    `Hi, I am interested in ${property.name} (${property.id}).`;

  return (
    <div className="rounded-[30px] border border-border bg-white p-6 shadow-sm sm:p-9">

      <div className="flex items-center justify-between gap-3">

        <span className="rounded-full bg-gold/20 px-4 py-2 text-xs font-bold text-navy">
          {property.status}
        </span>

        <span className="text-xs font-bold uppercase tracking-widest text-muted">
          {property.category}
        </span>
      </div>

      <div className="mt-5">

        {rows.map(([key, value]) => (
          <div
            key={key}
            className="flex flex-col justify-between gap-1 border-b border-border py-4 sm:flex-row sm:items-center sm:gap-5"
          >
            <span className="shrink-0 text-sm text-muted">
              {key}
            </span>

            <span className="text-left text-sm font-bold leading-relaxed text-foreground sm:max-w-[65%] sm:text-right">
              {value}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-7">

        <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
          Legal Information
        </p>

        <div className="mt-3 flex flex-wrap gap-2">

          {property.legal.map((item) => (
            <span
              key={item}
              className="rounded-full border border-gold bg-gold/10 px-4 py-2 text-sm font-bold text-navy"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-7">

        <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
          Amenities Nearby
        </p>

        <div className="mt-3 flex flex-wrap gap-2">

          {property.amenities.map((item) => (
            <span
              key={item}
              className="rounded-full bg-background px-4 py-2 text-sm font-bold text-foreground"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-7 text-sm leading-7 text-muted">
        {property.description}
      </p>

      <div className="mt-8 grid gap-3">

        <a
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(actionLink)}`}
          target="_blank"
          rel="noreferrer"
          className="flex h-[52px] items-center justify-center rounded-xl bg-navy font-bold text-white transition-colors hover:bg-royal-blue"
        >
          Enquire now
        </a>

        <a
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
            `I would like to book a site visit for ${property.name} (${property.id}).`,
          )}`}
          target="_blank"
          rel="noreferrer"
          className="flex h-[52px] items-center justify-center rounded-xl border-[1.5px] border-navy font-bold text-navy transition-colors hover:bg-navy hover:text-white"
        >
          Book a site visit
        </a>

        <a
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(actionLink)}`}
          target="_blank"
          rel="noreferrer"
          className="flex h-[52px] items-center justify-center rounded-xl bg-[#0B7A3E] font-bold text-white transition-colors hover:bg-[#086532]"
        >
          WhatsApp
        </a>
      </div>
    </div>
  );
}

/* =====================================================
   NEARBY LOCATIONS
===================================================== */

function NearbyLocations({
  property,
}: {
  property: Property;
}) {
  return (
    <section className="bg-white px-5 py-16 sm:py-24">

      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">

        <Reveal>

          <span className="inline-flex rounded-full border border-gold px-5 py-2 text-sm font-bold text-navy">
            Nearby locations
          </span>

          <h2 className="mt-7 max-w-lg font-heading text-4xl font-bold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-6xl">
            Life around your plot
          </h2>

          <p className="mt-4 max-w-md text-base leading-7 text-muted">
            Explore the important places and everyday
            conveniences located around this property.
          </p>

          <div className="mt-8">

            {property.nearby.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between border-b border-border py-5"
              >
                <span className="font-heading text-base font-bold text-foreground">
                  {item.name}
                </span>

                <span className="text-sm font-semibold text-muted">
                  {item.distance}
                </span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={150}>
          <PropertyMap nearby />
        </Reveal>
      </div>
    </section>
  );
}

/* =====================================================
   ARCHITECTURAL COLOR THEMES
===================================================== */

const STORY_THEMES = {
  Residential: {
    background: "#07152f",
    foreground: "#ffffff",
    muted: "#b7c3d2",
    accent: "#d4a64a",
    line: "rgba(255,255,255,0.15)",
  },

  Commercial: {
    background: "#e6e0d3",
    foreground: "#07152f",
    muted: "#535b63",
    accent: "#80581b",
    line: "rgba(7,21,47,0.16)",
  },

  Farmhouse: {
    background: "#263c32",
    foreground: "#ffffff",
    muted: "#c4d0c4",
    accent: "#e2c47c",
    line: "rgba(255,255,255,0.17)",
  },
};

/* =====================================================
   CINEMATIC SCROLL SHOWCASE
===================================================== */

function PropertyShowcase({
  properties,
  onDetails,
}: {
  properties: Property[];
  onDetails: (property: Property) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const count = properties.length;

  /* ===================================================
     REVERSIBLE SCROLL ANIMATION ENGINE
  =================================================== */

  useEffect(() => {
    const container = root.current;
    const viewport = stage.current;

    if (!container || !viewport || !count) {
      return;
    }

    const desktop = window.matchMedia(
      "(min-width: 900px)",
    );

    const motion = window.matchMedia(
      "(prefers-reduced-motion: no-preference)",
    );

    const panels = Array.from(
      viewport.querySelectorAll<HTMLElement>(
        "[data-story-panel]",
      ),
    );

    const scenes = panels.map((panel) => ({
      panel,

      media: panel.querySelector<HTMLElement>(
        "[data-story-media]",
      ),

      photo: panel.querySelector<HTMLElement>(
        "[data-story-photo]",
      ),

      title: panel.querySelectorAll<HTMLElement>(
        "[data-story-title]",
      ),

      header: panel.querySelectorAll<HTMLElement>(
        "[data-story-header]",
      ),

      content: panel.querySelectorAll<HTMLElement>(
        "[data-story-content]",
      ),

      lines: panel.querySelectorAll<HTMLElement>(
        "[data-story-line]",
      ),

      rules: panel.querySelectorAll<HTMLElement>(
        "[data-story-rule]",
      ),

      actions: panel.querySelectorAll<HTMLElement>(
        "[data-story-action]",
      ),
    }));

    type Scene = (typeof scenes)[number];

    const clamp = (value: number) =>
      Math.max(0, Math.min(1, value));

    const ease = (value: number) => {
      const t = clamp(value);

      return t * t * (3 - 2 * t);
    };

    const range = (
      value: number,
      start: number,
      end: number,
    ) => {
      return clamp(
        (value - start) / (end - start),
      );
    };

    let frame = 0;
    let active = false;

    let travel = 0;
    let step = 0;
    let lead = 0;
    let stickyTop = 0;
    let measuredHeight = 0;

    /* =============================================
       RESET PREVIOUS ANIMATIONS
    ============================================= */

    const resetStyles = () => {
      scenes.forEach((scene) => {
        scene.panel.style.removeProperty("visibility");
        scene.panel.style.removeProperty("clip-path");
        scene.panel.style.removeProperty("opacity");
        scene.panel.style.removeProperty("pointer-events");
        scene.panel.style.removeProperty("z-index");

        scene.panel.inert = false;
        scene.panel.removeAttribute("aria-hidden");

        scene.media?.style.removeProperty("clip-path");
        scene.photo?.style.removeProperty("transform");

        const elements = [
          ...scene.title,
          ...scene.header,
          ...scene.content,
          ...scene.lines,
          ...scene.rules,
          ...scene.actions,
        ];

        elements.forEach((element) => {
          element.style.removeProperty("opacity");
          element.style.removeProperty("transform");
        });
      });
    };

    /* =============================================
       TEXT MOTION
    ============================================= */

    const animateText = (
      elements: NodeListOf<HTMLElement>,
      progress: number,
      distance: number,
      stagger: number,
    ) => {
      elements.forEach((element, index) => {
        const delay = Math.min(
          index * stagger,
          0.32,
        );

        const value = ease(
          range(progress, delay, 1),
        );

        element.style.opacity = String(value);

        element.style.transform =
          `translate3d(0, ${distance * (1 - value)}px, 0)`;
      });
    };

    /* =============================================
       COMPLETE SCENE REVEAL
    ============================================= */

    const showContent = (
      scene: Scene,
      progress: number,
    ) => {
      const p = clamp(progress);

      if (scene.media) {
        const reveal = ease(
          range(p, 0, 0.8),
        );

        scene.media.style.clipPath =
          `inset(0 ${(1 - reveal) * 100}% 0 0)`;
      }

      if (scene.photo) {
        const zoom = 1 + (1 - p) * 0.16;

        scene.photo.style.transform =
          `translate3d(${(1 - p) * 5}%, 0, 0) scale(${zoom})`;
      }

      animateText(
        scene.header,
        range(p, 0, 0.65),
        18,
        0.025,
      );

      animateText(
        scene.title,
        range(p, 0.06, 0.75),
        70,
        0,
      );

      animateText(
        scene.content,
        range(p, 0.12, 0.95),
        35,
        0.045,
      );

      animateText(
        scene.actions,
        range(p, 0.4, 1),
        22,
        0.06,
      );

      scene.lines.forEach((line, index) => {
        const value = ease(
          range(
            p,
            index * 0.035,
            0.85,
          ),
        );

        line.style.transform =
          `scaleY(${value})`;

        line.style.opacity =
          String(value);
      });

      scene.rules.forEach((rule, index) => {
        const value = ease(
          range(
            p,
            Math.min(index * 0.035, 0.25),
            0.95,
          ),
        );

        rule.style.transform =
          `scaleX(${value})`;
      });
    };

    /* =============================================
       ENABLE / DISABLE CINEMATIC MODE
    ============================================= */

    const configure = () => {
      const shouldAnimate =
        desktop.matches &&
        motion.matches &&
        count > 1;

      if (shouldAnimate === active) {
        return;
      }

      active = shouldAnimate;

      resetStyles();

      if (active) {
        container.dataset.live = "true";
      } else {
        delete container.dataset.live;

        container.style.removeProperty("height");

        container.style.removeProperty(
          "--nx-pin-top",
        );

        measuredHeight = 0;
      }
    };

    /* =============================================
       CALCULATE SCROLL DISTANCE
    ============================================= */

    const measure = () => {
      if (!active) return;

      const height = window.innerHeight;

      measuredHeight = viewport.offsetHeight;

      /*
        If the screen is shorter than the content,
        pin at the bottom of the full stage rather
        than clipping its lower portion.
      */

      stickyTop = Math.min(
        0,
        height - measuredHeight,
      );

      /*
        Each transition gets a consistent amount
        of scrolling, based on viewport height.
      */

      step = height * 0.95;

      lead = height * 0.12;

      const tail = height * 0.15;

      travel =
        lead +
        step * (count - 1) +
        tail;

      container.style.setProperty(
        "--nx-pin-top",
        `${stickyTop}px`,
      );

      const requiredHeight =
        `${Math.ceil(measuredHeight + travel)}px`;

      if (container.style.height !== requiredHeight) {
        container.style.height = requiredHeight;
      }
    };

    /* =============================================
       MAIN SCROLL RENDERER

       All animation values are derived directly
       from current scroll position.

       No timers.
       No irreversible timeline callbacks.
       No autoplay.
    ============================================= */

    const render = () => {
      if (!active) return;

      const rootTop =
        container.getBoundingClientRect().top;

      const distance = Math.max(
        0,
        Math.min(
          travel,
          stickyTop - rootTop,
        ),
      );

      const position = Math.max(
        0,
        Math.min(
          count - 1,
          (distance - lead) / step,
        ),
      );

      const currentIndex = Math.floor(position);

      const nextIndex = Math.min(
        count - 1,
        currentIndex + 1,
      );

      const fraction = position - currentIndex;

      const transition = ease(
        range(fraction, 0.12, 0.92),
      );

      const switching =
        nextIndex !== currentIndex &&
        transition > 0;

      const interactiveIndex =
        switching && transition >= 0.5
          ? nextIndex
          : currentIndex;

      /*
        Hide everything except the outgoing
        and incoming property.
      */

      scenes.forEach((scene, index) => {
        const visible =
          index === currentIndex ||
          (switching && index === nextIndex);

        scene.panel.style.visibility =
          visible ? "visible" : "hidden";

        scene.panel.style.zIndex =
          String(index + 1);

        scene.panel.style.clipPath =
          "inset(0 0 0 0)";

        scene.panel.style.opacity = "1";

        const interactive =
          index === interactiveIndex;

        scene.panel.style.pointerEvents =
          interactive ? "auto" : "none";

        scene.panel.inert = !interactive;

        if (interactive) {
          scene.panel.removeAttribute("aria-hidden");
        } else {
          scene.panel.setAttribute("aria-hidden", "true");
        }
      });

      const current = scenes[currentIndex];

      /*
        The first property has its own entry reveal.
      */

      const firstReveal =
        currentIndex === 0 && !switching
          ? ease(
              range(
                window.innerHeight - rootTop,
                window.innerHeight * 0.05,
                window.innerHeight * 0.75,
              ),
            )
          : 1;

      showContent(current, firstReveal);

      /* ===========================================
         FULL-PANEL HORIZONTAL CINEMATIC WIPE
      =========================================== */

      if (switching) {
        const incoming = scenes[nextIndex];

        /*
          Incoming property reveals across the
          current property rather than below it.
        */

        incoming.panel.style.clipPath =
          `inset(0 0 0 ${(1 - transition) * 100}%)`;

        /*
          The previous photograph slowly zooms
          and moves in the opposite direction.
        */

        if (current.photo) {
          current.photo.style.transform =
            `translate3d(${transition * -6}%, 0, 0) scale(${1 + transition * 0.1})`;
        }

        /*
          Incoming photo and typography reveal
          progressively with the panel.
        */

        showContent(
          incoming,
          range(transition, 0.04, 0.98),
        );
      }
    };

    /* =============================================
       FRAME SCHEDULING
    ============================================= */

    const update = () => {
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;

        configure();

        if (!active) return;

        if (viewport.offsetHeight !== measuredHeight) {
          measure();
        }

        render();
      });
    };

    const resize = () => {
      configure();

      if (active) {
        measure();
        render();
      }
    };

    /*
      Initialize the cinematic stage before
      attaching the scroll listeners.
    */

    configure();

    if (active) {
      measure();
      render();
    }

    window.addEventListener(
      "scroll",
      update,
      { passive: true },
    );

    window.addEventListener("resize", resize);
    window.addEventListener("load", resize);

    desktop.addEventListener("change", resize);
    motion.addEventListener("change", resize);

    const observer = new ResizeObserver(() => {
      update();
    });

    observer.observe(viewport);

    /* =============================================
       CLEANUP
    ============================================= */

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", resize);
      window.removeEventListener("load", resize);

      desktop.removeEventListener("change", resize);
      motion.removeEventListener("change", resize);

      observer.disconnect();

      if (frame) {
        cancelAnimationFrame(frame);
      }

      resetStyles();

      delete container.dataset.live;

      container.style.removeProperty("height");

      container.style.removeProperty(
        "--nx-pin-top",
      );
    };
  }, [count, properties]);

  if (!count) return null;

  /* ===================================================
     PROPERTY SHOWCASE MARKUP
  =================================================== */

  return (
    <div
      ref={root}
      className="nx-showcase"
    >
      <div
        ref={stage}
        className="nx-story-stage"
      >

        {properties.map((p, index) => {
          const theme = STORY_THEMES[p.category];

          const isLight =
            p.category === "Commercial";

          const specifications = [
            {
              label: "Land area",
              value: `${p.sqft.toLocaleString("en-IN")} sq.ft`,
            },
            {
              label: "Dimensions",
              value: p.dimensions,
            },
            {
              label: "Facing",
              value: p.facing,
            },
            {
              label: "Rate",
              value: `₹ ${rate(p).toLocaleString("en-IN")} / sq.ft`,
            },
          ];

          return (
            <article
              key={p.id}
              data-story-panel
              className="nx-story-panel"
              aria-label={p.name}
              style={{
                backgroundColor: theme.background,
                color: theme.foreground,
              }}
            >

              {/* Architectural background grid */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <div className="mx-auto flex h-full max-w-[1440px] justify-between px-5 lg:px-10">

                  {[0, 1, 2, 3, 4].map((line) => (
                    <span
                      key={line}
                      data-story-line
                      className="nx-story-grid-line h-full w-px"
                      style={{
                        backgroundColor: theme.line,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="nx-panel-layout relative mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10">

                {/* PROPERTY HEADER */}

                <header
                  className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b pb-5"
                  style={{
                    borderColor: theme.line,
                  }}
                >
                  <div
                    data-story-header
                    className="flex items-center gap-4"
                  >
                    <span
                      className="font-heading text-xl font-medium"
                      style={{
                        color: theme.accent,
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      className="h-5 w-px"
                      style={{
                        backgroundColor: theme.line,
                      }}
                    />

                    <span className="text-xs font-semibold tracking-[0.15em]">
                      {p.id}
                    </span>
                  </div>

                  <div
                    data-story-header
                    className="hidden text-sm font-medium tracking-wide md:block"
                  >
                    {p.category} property
                  </div>

                  <div
                    data-story-header
                    className="flex items-center gap-2 text-sm"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          p.status === "Available"
                            ? isLight
                              ? "#26734a"
                              : "#9acf9d"
                            : p.status === "Sold"
                              ? "#969696"
                              : theme.accent,
                      }}
                    />

                    <span>{p.status}</span>
                  </div>
                </header>

                {/* MAIN PROPERTY LAYOUT */}

                <div className="nx-panel-body grid items-center gap-8 py-7 min-[900px]:grid-cols-[1.18fr_1fr] lg:gap-12 xl:gap-16">

                  {/* CINEMATIC PHOTOGRAPH */}

                  <div
                    data-story-media
                    className="nx-story-media aspect-[4/3] bg-[#24312f] min-[900px]:aspect-auto min-[900px]:h-[clamp(260px,56svh,620px)]"
                  >
                    <div
                      data-story-photo
                      className="nx-story-photo"
                    >
                      <Img
                        src={p.image}
                        alt={`${p.name}, ${p.category} property`}
                        eager
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="absolute bottom-0 left-0 max-w-full bg-black/65 px-5 py-3 text-sm font-medium text-white">
                      {p.location}
                    </div>
                  </div>

                  {/* PROPERTY CONTENT */}

                  <div className="min-w-0">

                    <p
                      data-story-content
                      className="text-xs font-semibold uppercase tracking-[0.24em]"
                      style={{
                        color: theme.accent,
                      }}
                    >
                      {p.category}
                    </p>

                    <div className="mt-4 overflow-hidden pb-1 nx-story-spacing">

                      <h3
                        data-story-title
                        className="nx-story-title font-heading text-[clamp(2.15rem,3.4vw,4rem)] font-medium leading-[1.06] tracking-[-0.045em]"
                      >
                        {p.name}
                      </h3>
                    </div>

                    <p
                      data-story-content
                      className="nx-story-description mt-4 max-w-xl text-sm leading-6 xl:text-base xl:leading-7"
                      style={{
                        color: theme.muted,
                      }}
                    >
                      {p.description}
                    </p>

                    {/* PROPERTY PRICE */}

                    <div className="mt-5 nx-story-spacing">

                      <p
                        data-story-content
                        className="text-xs font-medium uppercase tracking-[0.18em]"
                        style={{
                          color: theme.muted,
                        }}
                      >
                        Property price
                      </p>

                      <div className="overflow-hidden">

                        <p
                          data-story-content
                          className="nx-story-price mt-2 font-heading text-4xl font-semibold tracking-tight xl:text-5xl"
                          style={{
                            color: theme.accent,
                          }}
                        >
                          {money(p.priceLakhs)}
                        </p>
                      </div>
                    </div>

                    {/* SPECIFICATIONS */}

                    <dl className="mt-5 grid grid-cols-2 gap-x-6 nx-story-spacing">

                      {specifications.map((item) => (
                        <div
                          key={item.label}
                          className="nx-story-spec relative py-3"
                        >
                          <span
                            data-story-rule
                            aria-hidden="true"
                            className="nx-story-rule absolute inset-x-0 top-0 h-px"
                            style={{
                              backgroundColor: theme.line,
                            }}
                          />

                          <div data-story-content>

                            <dt
                              className="text-xs font-medium uppercase tracking-wide"
                              style={{
                                color: theme.muted,
                              }}
                            >
                              {item.label}
                            </dt>

                            <dd className="mt-1.5 font-heading text-lg font-medium">
                              {item.value}
                            </dd>
                          </div>
                        </div>
                      ))}
                    </dl>

                    <div
                      data-story-rule
                      className="nx-story-rule h-px"
                      style={{
                        backgroundColor: theme.line,
                      }}
                    />

                    {/* ACTIONS */}

                    <div className="mt-5 flex flex-wrap items-center gap-5 nx-story-spacing">

                      <button
                        data-story-action
                        type="button"
                        onClick={() => onDetails(p)}
                        className="nx-story-action inline-flex min-h-12 items-center gap-8 px-6 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4"
                        style={{
                          backgroundColor: "#d4a64a",
                          color: "#07152f",
                        }}
                      >
                        <span>View details</span>

                        <span className="nx-story-action-arrow text-xl">
                          ↗
                        </span>
                      </button>

                      <a
                        data-story-action
                        href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
                          `Hi, I am interested in ${p.name} (${p.id}).`,
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="nx-story-action inline-flex items-center gap-3 border-b py-2 text-sm font-semibold transition-opacity hover:opacity-75"
                        style={{
                          borderColor: theme.accent,
                        }}
                      >
                        Enquire now

                        <span
                          className="nx-story-action-arrow"
                          style={{
                            color: theme.accent,
                          }}
                        >
                          ↗
                        </span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* SCROLL PROGRESS INDICATOR */}

                <div
                  className="flex shrink-0 items-center justify-between gap-5 border-t pt-5"
                  style={{
                    borderColor: theme.line,
                  }}
                >
                  <div className="flex items-center gap-3 text-sm">

                    <span
                      className="font-heading font-semibold"
                      style={{
                        color: theme.accent,
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      style={{
                        color: theme.muted,
                      }}
                    >
                      /
                    </span>

                    <span
                      style={{
                        color: theme.muted,
                      }}
                    >
                      {String(count).padStart(2, "0")}
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="flex w-32 items-center gap-1.5 sm:w-64"
                  >
                    {properties.map((item, i) => (
                      <span
                        key={item.id}
                        className="h-[2px] flex-1"
                        style={{
                          backgroundColor:
                            index >= i
                              ? theme.accent
                              : theme.line,
                        }}
                      />
                    ))}
                  </div>

                  <span
                    className="hidden text-xs tracking-wider lg:block"
                    style={{
                      color: theme.muted,
                    }}
                  >
                    {index === count - 1
                      ? "Continue scrolling"
                      : "Scroll to explore"}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* =====================================================
   MAIN PROPERTIES PAGE
===================================================== */

export default function PropertiesPage() {
  const [category, setCategory] =
    useState<Category | "All">("All");

  const [budget, setBudget] =
    useState<number>(0);

  const [facing, setFacing] =
    useState<Facing | "All">("All");

  const [status, setStatus] =
    useState<Status | "All">("All");

  const [sort, setSort] = useState<
    "default" | "price" | "size"
  >("default");

  const [open, setOpen] =
    useState<Property | null>(null);

  /* PROPERTY FILTER LOGIC */

  const results = useMemo(() => {
    const list = PROPERTIES.filter(
      (p) =>
        (category === "All" ||
          p.category === category) &&
        (budget === 0 ||
          p.priceLakhs <= budget) &&
        (facing === "All" ||
          p.facing === facing) &&
        (status === "All" ||
          p.status === status),
    );

    if (sort === "price") {
      list.sort(
        (a, b) => a.priceLakhs - b.priceLakhs,
      );
    }

    if (sort === "size") {
      list.sort(
        (a, b) => a.sqft - b.sqft,
      );
    }

    return list;
  }, [
    category,
    budget,
    facing,
    status,
    sort,
  ]);

  const reset = () => {
    setCategory("All");
    setBudget(0);
    setFacing("All");
    setStatus("All");
    setSort("default");
  };

  /* Refresh existing GSAP hero measurements */

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(frame);
  }, [results]);

  /* MODAL BEHAVIOR */

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
      }
    };

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        onKey,
      );
    };
  }, [open]);

  const field =
    "mt-2 h-12 w-full rounded-xl border border-border bg-white px-4 text-[15px] text-foreground focus:outline-2 focus:outline-gold";

  const label =
    "text-xs font-semibold uppercase tracking-wider text-muted";

  return (
    <main className="min-h-screen overflow-x-clip bg-background font-body text-foreground">

      <style>{css}</style>

      <ScrollProgress />

      {/* EXISTING 3D HERO */}

      <h1 className="sr-only">
        Explore Nexus Homes properties
      </h1>

      <PropertyJourney />

      {/* SEARCH AND FILTERS */}

      <section
        className="relative z-10 mx-auto max-w-7xl px-5 pt-10 lg:px-8 lg:pt-14"
        aria-label="Search properties"
      >
        <div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

            <h2 className="font-heading text-2xl font-semibold tracking-tight text-navy">
              Explore our properties
            </h2>

            <div className="flex flex-wrap gap-3">

              <a
                href="#listings"
                className="rounded-xl bg-gold px-6 py-3 font-semibold text-navy transition-colors hover:bg-gold-hover"
              >
                View plots
              </a>

              <a
                href={`https://wa.me/${WHATSAPP}`}
                className="rounded-xl border border-border px-6 py-3 font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="rounded-3xl border border-border bg-white p-6 shadow-[0_30px_70px_rgba(7,21,47,.18)] lg:p-8"
          >
            <div className="grid items-end gap-4 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto]">

              {/* LOCATION */}

              <div>

                <label
                  className={label}
                  htmlFor="loc"
                >
                  Location
                </label>

                <select
                  id="loc"
                  className={field}
                  defaultValue="madurai"
                >
                  <option value="madurai">
                    Madurai – all areas
                  </option>
                </select>
              </div>

              {/* CATEGORY */}

              <div>

                <label
                  className={label}
                  htmlFor="cat"
                >
                  Category
                </label>

                <select
                  id="cat"
                  className={field}
                  value={category}
                  onChange={(e) =>
                    setCategory(
                      e.target.value as Category | "All",
                    )
                  }
                >
                  <option value="All">
                    All categories
                  </option>

                  {CATEGORIES.map((c) => (
                    <option key={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* BUDGET */}

              <div>

                <label
                  className={label}
                  htmlFor="bud"
                >
                  Max budget
                </label>

                <select
                  id="bud"
                  className={field}
                  value={budget}
                  onChange={(e) =>
                    setBudget(Number(e.target.value))
                  }
                >
                  <option value={0}>Any budget</option>
                  <option value={30}>Up to ₹ 30 Lakhs</option>
                  <option value={50}>Up to ₹ 50 Lakhs</option>
                  <option value={100}>Up to ₹ 100 Lakhs</option>
                </select>
              </div>

              <a
                href="#listings"
                className="flex h-12 items-center justify-center rounded-xl bg-navy px-8 font-semibold text-white transition-colors hover:bg-royal-blue"
              >
                Show {results.length}{" "}
                {results.length === 1 ? "plot" : "plots"}
              </a>
            </div>

            {/* ADDITIONAL FILTERS */}

            <div className="mt-6 grid gap-4 border-t border-border pt-6 lg:grid-cols-[auto_auto_1fr] lg:items-center">

              {/* FACING */}

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Facing"
              >
                <span className={`${label} mr-1`}>
                  Facing
                </span>

                <Chip
                  active={facing === "All"}
                  onClick={() => setFacing("All")}
                >
                  Any
                </Chip>

                {FACINGS.map((f) => (
                  <Chip
                    key={f}
                    active={facing === f}
                    onClick={() => setFacing(f)}
                  >
                    {f}
                  </Chip>
                ))}
              </div>

              {/* STATUS */}

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Status"
              >
                <span className={`${label} mr-1`}>
                  Status
                </span>

                <Chip
                  active={status === "All"}
                  onClick={() => setStatus("All")}
                >
                  Any
                </Chip>

                {STATUSES.map((s) => (
                  <Chip
                    key={s}
                    active={status === s}
                    onClick={() => setStatus(s)}
                  >
                    {s}
                  </Chip>
                ))}
              </div>

              {/* SORT */}

              <div className="flex items-center gap-3 lg:justify-end">

                <label
                  className={label}
                  htmlFor="sort"
                >
                  Sort
                </label>

                <select
                  id="sort"
                  className="h-11 rounded-xl border border-border bg-white px-3 text-sm"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as typeof sort)
                  }
                >
                  <option value="default">
                    Featured
                  </option>

                  <option value="price">
                    Price, low to high
                  </option>

                  <option value="size">
                    Size, small to large
                  </option>
                </select>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* CINEMATIC PROPERTY LISTINGS */}

      <section
        id="listings"
        className="scroll-mt-6 pb-20 pt-16 lg:pt-24"
        aria-labelledby="property-listings-title"
      >

        <div className="mx-auto max-w-[1440px] px-5 pb-10 sm:px-8 lg:px-10 lg:pb-14">

          <div className="flex flex-wrap items-end justify-between gap-6">

            <div>

              <h2
                id="property-listings-title"
                className="font-heading text-4xl font-semibold leading-tight tracking-[-0.045em] text-navy sm:text-5xl lg:text-6xl"
              >
                Explore our properties.
              </h2>

              <p
                aria-live="polite"
                className="mt-4 text-sm text-muted sm:text-base"
              >
                Showing {results.length} of{" "}
                {PROPERTIES.length} properties
              </p>
            </div>

            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-3 border-b border-gold pb-2 text-sm font-semibold text-navy focus-visible:outline-2 focus-visible:outline-gold"
            >
              Clear all filters
              <span>↗</span>
            </button>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="mx-auto max-w-7xl px-5 lg:px-8">

            <div className="anim-pop border border-dashed border-border bg-white px-6 py-16 text-center">

              <p className="font-heading text-2xl font-semibold text-navy">
                No plots match these filters
              </p>

              <p className="mx-auto mt-3 max-w-md leading-7 text-muted">
                Try a higher budget or clear the
                facing and status filters.
              </p>

              <button
                type="button"
                onClick={reset}
                className="mt-7 bg-gold px-7 py-3 font-semibold text-navy transition-colors hover:bg-gold-hover"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : (
          <PropertyShowcase
            key={results
              .map((property) => property.id)
              .join("|")}
            properties={results}
            onDetails={(property) => setOpen(property)}
          />
        )}
      </section>

      {/* BOOK A SITE VISIT */}

      <section className="px-5 pb-20 lg:px-8">

        <Reveal className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-navy p-10 text-white lg:p-14">

          <div>

            <h2 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
              See the land before you decide.
            </h2>

            <p className="mt-2 text-white/80">
              Book a free site visit. No registration
              needed.
            </p>
          </div>

          <a
            href="/contact"
            className="rounded-xl bg-gold px-8 py-4 font-semibold text-navy transition-colors hover:bg-gold-hover"
          >
            Book a site visit
          </a>
        </Reveal>
      </section>

      {/* PROPERTY DETAILS MODAL */}

      {open && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-navy/75 p-3 sm:p-6"
          onClick={() => setOpen(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={open.name}
            onClick={(e) => e.stopPropagation()}
            className="anim-pop mx-auto my-4 w-full max-w-7xl overflow-hidden rounded-[28px] bg-background sm:my-8"
          >

            {/* MODAL HEADER */}

            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-white px-5 py-4 sm:px-8">

              <div>

                <p className="text-xs font-bold uppercase tracking-widest text-gold">
                  Property Details
                </p>

                <p className="mt-1 font-heading text-lg font-bold text-navy">
                  {open.name}
                </p>
              </div>

              <button
                onClick={() => setOpen(null)}
                aria-label="Close details"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-background text-2xl text-navy transition-colors hover:bg-gold"
              >
                ×
              </button>
            </div>

            {/* PROPERTY DETAILS */}

            <section className="px-5 py-12 sm:px-8 sm:py-16">

              <div className="mx-auto max-w-7xl">

                <div className="mb-9 flex flex-wrap items-end justify-between gap-4">

                  <div>

                    <span className="text-sm font-semibold text-gold">
                      {open.id} · {open.category}
                    </span>

                    <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                      {open.name}
                    </h2>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold ${
                      statusStyle[open.status]
                    }`}
                  >
                    {open.status}
                  </span>
                </div>

                <div className="grid items-start gap-8 lg:grid-cols-[1.16fr_.84fr] xl:gap-10">

                  <div>

                    <PropertyGallery
                      key={open.id}
                      property={open}
                    />

                    <div className="mt-6">
                      <PropertyMap />
                    </div>
                  </div>

                  <PropertyInformation
                    property={open}
                  />
                </div>
              </div>
            </section>

            <NearbyLocations property={open} />

            {/* MODAL FOOTER */}

            <div className="flex flex-wrap items-center justify-between gap-4 bg-navy px-6 py-6 text-white sm:px-10">

              <div>

                <p className="font-heading text-lg font-bold">
                  Interested in this property?
                </p>

                <p className="mt-1 text-sm text-white/65">
                  Contact us to arrange your
                  property visit.
                </p>
              </div>

              <button
                onClick={() => setOpen(null)}
                className="rounded-xl bg-gold px-6 py-3 font-bold text-navy transition-colors hover:bg-gold-hover"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}