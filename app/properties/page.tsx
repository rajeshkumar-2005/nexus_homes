"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import HeroIntro from "./HeroIntro";
import PropertyStory, { type Scene } from "./PropertyStory";

/* ----------------------------- Types & data ----------------------------- */

type Status = "Available" | "Sold" | "Under development";
type Facing = "East" | "West" | "North" | "South";
type Category = "Residential" | "Commercial" | "Agricultural";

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
  nearby: { name: string; distance: string }[];
  description: string;
  // Optional: shown in the story section when provided
  builtUpSqft?: number;
  bedrooms?: number;
  bathrooms?: number;
  features?: string[];
}

// Unsplash ids start with "photo-"; other names are Wikimedia Commons files
const PHOTOS = [
  // 0-6: layout plots
  ["photo-1773299567657-a4bf83503ce5", "Layout plots and roads in rural India"],
  ["photo-1747854805840-9be7d5e360e6", "New development plots marked out"],
  ["photo-1774697443203-0f54409d1613", "Residential area with houses and vacant plots"],
  ["photo-1777268209440-296c2bb6facf", "Vacant plot beside a street"],
  ["photo-1782332317959-287a6cc4613a", "Neighbourhood plots along a road"],
  ["photo-1764222233275-87dc016c11dc", "Development with buildings and roads"],
  ["photo-1773215023063-e662ea91a69c", "New housing development site"],
  // 7: farmland
  ["Paddy Fields Thanjavur.jpg", "Fields in Thanjavur district"],
  // 8-9: villas
  ["photo-1613490493576-7fde63acd811", "Modern villa with pool"],
  ["photo-1512917774080-9991f1c4c750", "Villa with swimming pool"],
  // 10-11: more farmland, for the farmland gallery
  ["Rice Paddy Fields in Tamil Nadu.jpg", "Green farmland in Tamil Nadu"],
  ["Field at Uthirameroor Kancheepuram district tamil nadu.jpg", "Open field in Kancheepuram district"],
];

const photo = (i: number, width = 1280) => {
  const name = PHOTOS[i][0];
  return name.startsWith("photo-")
    ? `https://images.unsplash.com/${name}?auto=format&fit=crop&w=${width}&q=80`
    : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(name)}?width=${width}`;
};

// Photos for the hero and story. Swap in your own property photos here.
const SHOWCASE = PHOTOS.slice(0, 10).map(([, alt], i) => ({ src: photo(i, 1920), alt }));

const COMPANY_NAME = "Organization Name";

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
    legal: ["Patta", "EC", "DTCP Approved", "RERA"],
    amenities: ["Schools", "Colleges", "Hospitals", "Transport", "Shopping"],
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
    legal: ["Patta", "EC", "Commercial Approval"],
    amenities: ["Markets", "Banks", "Hospitals", "Transport", "Shopping"],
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
    name: "Palm Fields, Farmland 07",
    location: "Area name, Madurai district",
    address: "Village Road, Madurai District, Tamil Nadu",
    category: "Agricultural",
    status: "Available",
    facing: "North",
    sqft: 43560,
    dimensions: "1 acre",
    priceLakhs: 42,
    road: "20 ft village road",
    image: photo(7),
    gallery: [
      photo(7),
      photo(10),
      photo(11),
      photo(0),
    ],
    legal: ["Patta", "EC", "Clear Title"],
    amenities: ["Borewell", "Canal", "Highway", "Transport"],
    nearby: [
      { name: "Schools", distance: "3.0 km" },
      { name: "Colleges", distance: "5.0 km" },
      { name: "Hospitals", distance: "4.0 km" },
      { name: "Bus stops", distance: "1.0 km" },
      { name: "Shopping centres", distance: "3.5 km" },
    ],
    description:
      "Fertile one-acre farmland with water access, open surroundings and an all-weather approach road. Suitable for agricultural development.",
  },
];

const STATUSES: Status[] = ["Available", "Under development", "Sold"];
const FACINGS: Facing[] = ["East", "West", "North", "South"];
const CATEGORIES: Category[] = ["Residential", "Commercial", "Agricultural"];

const WHATSAPP = "910000000000";

const rate = (p: Property) => Math.round((p.priceLakhs * 100000) / p.sqft);
const money = (lakhs: number) => `₹ ${lakhs} Lakhs`;

const propertyScene = (p: Property): Scene => ({
  id: p.id,
  image: p.image.replace(/w=\d+/, "w=2000"),
  alt: p.name,
  kicker: `${p.category} · ${p.status}`,
  title: p.name,
  text: p.description,
  facts: (
    [
      ["Price", money(p.priceLakhs)],
      ["Land area", `${p.sqft.toLocaleString("en-IN")} sq.ft`],
      ["Built-up", p.builtUpSqft ? `${p.builtUpSqft.toLocaleString("en-IN")} sq.ft` : ""],
      ["Bedrooms", p.bedrooms ? String(p.bedrooms) : ""],
      ["Bathrooms", p.bathrooms ? String(p.bathrooms) : ""],
      ["Facing", p.facing],
      ["Location", p.location],
      ["Road", p.road],
      ["Documents", p.legal.join(", ")],
    ] as [string, string][]
  ).filter(([, value]) => value),
});

// Expanding panels, in order: four land scenes and one villa
const SCENES: Scene[] = [
  {
    image: SHOWCASE[0].src,
    alt: SHOWCASE[0].alt,
    kicker: "Layout plots",
    title: "Land ready for your plans.",
    text: "Marked plots with road access, ready for the home you have in mind.",
    facts: [],
  },
  propertyScene(PROPERTIES[0]),
  {
    image: SHOWCASE[8].src,
    alt: SHOWCASE[8].alt,
    kicker: "Villas",
    title: "Build the life you picture.",
    text: "Thoughtful planning and architecture that welcomes you home.",
    facts: [],
  },
  propertyScene(PROPERTIES[2]),
  propertyScene(PROPERTIES[1]),
];

/* ------------------------------ Animation CSS ---------------------------- */

const css = `
@keyframes wall {
  from { transform:translateX(0) }
  to { transform:translateX(-50%) }
}
@keyframes rise {
  from { opacity:0;transform:translateX(80px) }
  to { opacity:1;transform:none }
}
@keyframes pop {
  from { opacity:0;transform:translateY(16px) scale(.96) }
  to { opacity:1;transform:none }
}
@keyframes line {
  from { transform:scaleX(0) }
  to { transform:scaleX(1) }
}

.anim-wall { animation:wall 18s linear infinite;will-change:transform }
.anim-rise { animation:rise .9s cubic-bezier(.2,.7,.2,1) both }
.anim-pop { animation:pop .35s cubic-bezier(.2,.7,.2,1) both }
.anim-line { transform-origin:left;animation:line 1s .6s cubic-bezier(.2,.7,.2,1) both }
.intro-wait .anim-rise,.intro-wait .anim-line { animation-play-state:paused }

@media(prefers-reduced-motion:reduce) {
  .anim-wall,.anim-rise,.anim-pop,.anim-line { animation:none }
}
`;

/* ------------------------------ Small helpers ---------------------------- */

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
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.12) setShow(true);
        else if (!e.isIntersecting) setShow(false);
      },
      { threshold: [0, 0.12] },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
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
        className={`bg-gradient-to-br from-royal-blue to-navy ${className}`}
      />
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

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

/* ------------------------------ Hero photo wall -------------------------- */

// Hero rows, mostly land with a few villas (8 and 9)
const WALL = [
  [0, 1, 8, 2, 3, 4],
  [5, 6, 9, 7, 0, 2],
  [3, 8, 4, 1, 9, 5],
];
// Seconds per loop: lower is faster
const WALL_SPEED = [22, 30, 26];

function HeroWall() {
  return (
    <div className="absolute inset-0 -z-20 flex flex-col gap-3 overflow-hidden" aria-hidden="true">
      {WALL.map((row, r) => (
        <div key={r} className="min-h-0 flex-1">
          <div className="anim-wall flex h-full w-max" style={{ animationDuration: `${WALL_SPEED[r]}s` }}>
            {/* listed twice so the loop has no seam */}
            {[...row, ...row].map((n, i) => (
              <div key={i} className="aspect-[4/3] h-full shrink-0 pr-3">
                <Img
                  src={photo(n, 960)}
                  alt=""
                  eager
                  className="h-full w-full rounded-2xl object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* --------------------------- Scroll progress bar ------------------------- */

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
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
      style={{ transform: "scaleX(0)" }}
    />
  );
}

/* ----------------------------- Map component ----------------------------- */

function PropertyMap({ nearby = false }: { nearby?: boolean }) {
  const [view, setView] = useState<"Map" | "Satellite">("Map");

  return (
    <div
      className={`relative isolate overflow-hidden rounded-[28px] ${
        nearby ? "aspect-[4/3]" : "aspect-[16/8]"
      } ${view === "Satellite" ? "bg-[#64735f]" : "bg-[#e9eaf0]"}`}
    >
      {/* Background pattern */}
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

      {/* Roads */}
      <div className="absolute left-[-10%] top-[46%] h-8 w-[120%] rotate-[-8deg] rounded-full bg-white shadow-sm" />
      <div className="absolute left-[25%] top-[-30%] h-[160%] w-8 rotate-[13deg] rounded-full bg-white shadow-sm" />
      <div className="absolute right-[25%] top-[-30%] h-[160%] w-7 rotate-[-10deg] rounded-full bg-white shadow-sm" />

      {/* Nearby radius */}
      <div className="absolute left-1/2 top-1/2 flex aspect-square w-[58%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-dashed border-gold bg-gold/20">
        <div className="absolute left-[12%] top-[15%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute right-[12%] top-[15%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute bottom-[15%] left-[12%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />
        <div className="absolute bottom-[15%] right-[12%] h-3 w-3 rounded-full bg-navy ring-4 ring-white" />

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy ring-[7px] ring-white shadow-lg">
          <div className="h-2 w-2 rounded-full bg-gold" />
        </div>
      </div>

      {/* Toggle */}
      <div className="absolute left-4 top-4 z-10 flex gap-2">
        {(["Map", "Satellite"] as const).map((v) => (
          <button
            key={v}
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

/* ----------------------------- Gallery component ------------------------- */

function PropertyGallery({ property }: { property: Property }) {
  const [selected, setSelected] = useState(0);
  const [videoSelected, setVideoSelected] = useState(false);

  return (
    <div>
      {/* Main photo */}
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
            src={property.gallery[selected]}
            alt={property.name}
            eager
            className="h-full w-full object-cover"
          />
        )}

        {!videoSelected && (
          <div className="absolute bottom-4 left-4 rounded-full bg-navy/80 px-4 py-2 text-xs font-semibold text-white backdrop-blur">
            {selected + 1} / {property.gallery.length} Photos
          </div>
        )}
      </div>

      {/* Thumbnail row */}
      <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
        {property.gallery.slice(0, 3).map((photo, i) => (
          <button
            key={photo}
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
              src={photo}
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
          <span className="mt-2 text-xs font-bold">Video</span>
        </button>
      </div>
    </div>
  );
}

/* --------------------------- Property detail card ------------------------ */

function PropertyInformation({ property }: { property: Property }) {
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

  const actionLink = `Hi, I am interested in ${property.name} (${property.id}).`;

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

      {/* Key value rows */}
      <div className="mt-5">
        {rows.map(([key, value]) => (
          <div
            key={key}
            className="flex flex-col justify-between gap-1 border-b border-border py-4 sm:flex-row sm:items-center sm:gap-5"
          >
            <span className="shrink-0 text-sm text-muted">{key}</span>
            <span className="text-left text-sm font-bold leading-relaxed text-foreground sm:max-w-[65%] sm:text-right">
              {value}
            </span>
          </div>
        ))}
      </div>

      {/* Legal information */}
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

      {/* Amenities */}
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

      {/* Description */}
      <p className="mt-7 text-sm leading-7 text-muted">
        {property.description}
      </p>

      {/* Buttons */}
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
          href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`I would like to book a site visit for ${property.name} (${property.id}).`)}`}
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

/* --------------------------- Nearby locations ---------------------------- */

function NearbyLocations({ property }: { property: Property }) {
  return (
    <section className="bg-white px-5 py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        {/* Left content */}
        <Reveal>
          <span className="inline-flex rounded-full border border-gold px-5 py-2 text-sm font-bold text-navy">
            Nearby locations
          </span>

          <h2 className="mt-7 max-w-lg font-heading text-4xl font-bold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-6xl">
            Life around your plot
          </h2>

          <p className="mt-4 max-w-md text-base leading-7 text-muted">
            Explore the important places and everyday conveniences located
            around this property.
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

        {/* Right map */}
        <Reveal delay={150}>
          <PropertyMap nearby />
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- Page ---------------------------------- */

export default function PropertiesPage() {
  const [category, setCategory] = useState<Category | "All">("All");
  const [budget, setBudget] = useState<number>(0);
  const [facing, setFacing] = useState<Facing | "All">("All");
  const [status, setStatus] = useState<Status | "All">("All");
  const [sort, setSort] = useState<"default" | "price" | "size">("default");

  const [open, setOpen] = useState<Property | null>(null);
  const [introDone, setIntroDone] = useState(false);

  const results = useMemo(() => {
    const list = PROPERTIES.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        (budget === 0 || p.priceLakhs <= budget) &&
        (facing === "All" || p.facing === facing) &&
        (status === "All" || p.status === status),
    );

    if (sort === "price") list.sort((a, b) => a.priceLakhs - b.priceLakhs);
    if (sort === "size") list.sort((a, b) => a.sqft - b.sqft);

    return list;
  }, [category, budget, facing, status, sort]);

  const reset = () => {
    setCategory("All");
    setBudget(0);
    setFacing("All");
    setStatus("All");
    setSort("default");
  };

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setOpen(null);

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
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
      <HeroIntro name={COMPANY_NAME} onDone={() => setIntroDone(true)} />

      {/* ------------------------------ Hero ------------------------------ */}

      <section
        className={`relative isolate flex min-h-[100svh] items-center overflow-hidden bg-navy text-white ${
          introDone ? "" : "intro-wait"
        }`}
      >
        <HeroWall />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/90 via-navy/60 to-navy/20" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-navy/70 to-transparent" />

        <div className="mx-auto w-full max-w-7xl px-5 pb-40 pt-24 lg:px-8">
          <div>
            <p
              className="anim-rise inline-block rounded-full border border-gold/60 px-4 py-1.5 text-sm font-semibold text-gold"
              style={{ animationDelay: "100ms" }}
            >
              Verified plots across Madurai
            </p>

            <h1 className="mt-6 font-heading text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              {["Land", "you", "can", "trust."].map((w, i) => (
                <span
                  key={w}
                  className="anim-rise mr-4 inline-block"
                  style={{ animationDelay: `${250 + i * 110}ms` }}
                >
                  {w}
                </span>
              ))}
              <br />
              {["Plots", "worth", "building", "on."].map((w, i) => (
                <span
                  key={w}
                  className="anim-rise mr-4 inline-block text-gold"
                  style={{ animationDelay: `${700 + i * 110}ms` }}
                >
                  {w}
                </span>
              ))}
            </h1>

            <div className="anim-line mt-8 h-1 w-28 rounded bg-gold" />

            <p
              className="anim-rise mt-6 max-w-lg text-lg leading-relaxed text-white/85"
              style={{ animationDelay: "1200ms" }}
            >
              Browse residential, commercial and agricultural land with clear
              titles, road access and nearby amenities shown up front.
            </p>

            <div
              className="anim-rise mt-9 flex flex-wrap gap-3"
              style={{ animationDelay: "1350ms" }}
            >
              <a
                href="#listings"
                className="rounded-xl bg-gold px-7 py-3.5 font-semibold text-navy transition-colors hover:bg-gold-hover"
              >
                View plots
              </a>

              <a
                href={`https://wa.me/${WHATSAPP}`}
                className="rounded-xl border border-white/50 px-7 py-3.5 font-semibold transition-colors hover:bg-white hover:text-navy"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

        </div>
      </section>

      {/* ----------------------- Search & filters ------------------------- */}

      <section
        className="relative z-10 mx-auto -mt-28 max-w-7xl px-5 lg:px-8"
        aria-label="Search properties"
      >
        <div
          className={`transition-all delay-300 duration-700 ease-out motion-reduce:transition-none ${
            introDone ? "translate-x-0 opacity-100" : "translate-x-24 opacity-0"
          }`}
        >
          <form
            onSubmit={(e) => e.preventDefault()}
            className="rounded-3xl border border-border bg-white p-6 shadow-[0_30px_70px_rgba(7,21,47,.18)] lg:p-8"
          >
            <div className="grid items-end gap-4 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto]">
              <div>
                <label className={label} htmlFor="loc">
                  Location
                </label>
                <select id="loc" className={field} defaultValue="madurai">
                  <option value="madurai">Madurai – all areas</option>
                </select>
              </div>

              <div>
                <label className={label} htmlFor="cat">
                  Category
                </label>
                <select
                  id="cat"
                  className={field}
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as Category | "All")
                  }
                >
                  <option value="All">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={label} htmlFor="bud">
                  Max budget
                </label>
                <select
                  id="bud"
                  className={field}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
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

            <div className="mt-6 grid gap-4 border-t border-border pt-6 lg:grid-cols-[auto_auto_1fr] lg:items-center">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Facing"
              >
                <span className={`${label} mr-1`}>Facing</span>
                <Chip active={facing === "All"} onClick={() => setFacing("All")}>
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

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Status"
              >
                <span className={`${label} mr-1`}>Status</span>
                <Chip active={status === "All"} onClick={() => setStatus("All")}>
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

              <div className="flex items-center gap-3 lg:justify-end">
                <label className={label} htmlFor="sort">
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
                  <option value="default">Featured</option>
                  <option value="price">Price, low to high</option>
                  <option value="size">Size, small to large</option>
                </select>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* --------------------------- Property story ------------------------ */}

      <PropertyStory
        scenes={SCENES}
        opening={SHOWCASE[0]}
        onSelect={(id) => setOpen(PROPERTIES.find((p) => p.id === id) ?? null)}
        refreshKey={results.length}
      />

      {/* ----------------------------- Listings --------------------------- */}

      <section
        id="listings"
        className="mx-auto max-w-7xl scroll-mt-6 px-5 py-20 lg:px-8"
      >
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">
              Plots available now
            </h2>
            <p className="mt-3 text-muted">
              Showing {results.length} of {PROPERTIES.length} properties
            </p>
          </div>

          <button
            onClick={reset}
            className="text-sm font-semibold text-royal-blue underline-offset-4 hover:underline"
          >
            Clear all filters
          </button>
        </Reveal>

        {results.length === 0 ? (
          <div className="anim-pop rounded-3xl border border-dashed border-border bg-white p-14 text-center">
            <p className="font-heading text-2xl font-semibold">
              No plots match these filters
            </p>
            <p className="mt-2 text-muted">
              Try a higher budget or clear the facing and status filters.
            </p>
            <button
              onClick={reset}
              className="mt-6 rounded-xl bg-gold px-6 py-3 font-semibold text-navy hover:bg-gold-hover"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
            {results.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 120}>
              <article
                className="group h-full overflow-hidden rounded-3xl border border-border bg-white transition-shadow duration-300 hover:shadow-[0_24px_50px_rgba(7,21,47,.14)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                  <Img
                    src={p.image}
                    alt={`${p.category} property: ${p.name}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />

                  <span
                    className={`absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-xs font-bold ${statusStyle[p.status]}`}
                  >
                    {p.status}
                  </span>

                  <span className="absolute right-4 top-4 rounded-full bg-navy/80 px-3 py-1.5 text-xs font-semibold text-white">
                    {p.category}
                  </span>

                  <p className="absolute bottom-4 left-4 font-heading text-3xl font-bold text-white">
                    {money(p.priceLakhs)}
                  </p>
                </div>

                <div className="p-6">
                  <h3 className="font-heading text-xl font-bold leading-snug">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {p.location} · ID {p.id}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-border py-4 text-sm">
                    <div>
                      <dt className="text-muted">Area</dt>
                      <dd className="mt-0.5 font-semibold">
                        {p.sqft.toLocaleString("en-IN")} sq.ft
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Dimensions</dt>
                      <dd className="mt-0.5 font-semibold">
                        {p.dimensions}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Facing</dt>
                      <dd className="mt-0.5 font-semibold">{p.facing}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Rate</dt>
                      <dd className="mt-0.5 font-semibold">
                        ₹ {rate(p).toLocaleString("en-IN")} / sq.ft
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => setOpen(p)}
                      className="flex-1 rounded-xl bg-navy py-3 font-semibold text-white transition-colors hover:bg-royal-blue"
                    >
                      View details
                    </button>

                    <a
                      href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi, I am interested in ${p.name} (${p.id}).`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl bg-gold px-5 py-3 font-semibold text-navy transition-colors hover:bg-gold-hover"
                    >
                      Enquire
                    </a>
                  </div>
                </div>
              </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------ CTA ------------------------------- */}

      <section className="px-5 pb-20 lg:px-8">
        <Reveal className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-navy p-10 text-white lg:p-14">
          <div>
            <h2 className="font-heading text-3xl font-bold tracking-tight md:text-4xl">
              See the land before you decide.
            </h2>
            <p className="mt-2 text-white/80">
              Book a free site visit. No registration needed.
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

      {/* Photo credits: these licences ask you to name the source */}
      <p className="px-5 pb-8 text-center text-xs leading-6 text-muted">
        Photos from Wikimedia Commons:{" "}
        {PHOTOS.filter(([name]) => !name.startsWith("photo-")).map(([file], i) => (
          <a
            key={file}
            href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`}
            target="_blank"
            rel="noreferrer"
            className="mx-1 underline"
          >
            {i + 1}
          </a>
        ))}
      </p>

      {/* ------------------------- Property details ------------------------ */}

      {open && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-navy/75 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setOpen(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={open.name}
            onClick={(e) => e.stopPropagation()}
            className="anim-pop mx-auto my-4 w-full max-w-7xl overflow-hidden rounded-[28px] bg-background sm:my-8"
          >
            {/* Header */}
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

            {/* Details section */}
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

                  <span className={`rounded-full px-4 py-2 text-xs font-bold ${statusStyle[open.status]}`}>
                    {open.status}
                  </span>
                </div>

                <div className="grid items-start gap-8 lg:grid-cols-[1.16fr_.84fr] xl:gap-10">
                  {/* Gallery and map */}
                  <div>
                    <PropertyGallery property={open} />

                    <div className="mt-6">
                      <PropertyMap />
                    </div>
                  </div>

                  {/* Information card */}
                  <PropertyInformation property={open} />
                </div>
              </div>
            </section>

            {/* Nearby locations */}
            <NearbyLocations property={open} />

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-navy px-6 py-6 text-white sm:px-10">
              <div>
                <p className="font-heading text-lg font-bold">
                  Interested in this property?
                </p>
                <p className="mt-1 text-sm text-white/65">
                  Contact us to arrange your property visit.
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
