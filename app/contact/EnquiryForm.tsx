"use client";

import { useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
  BACKEND INTEGRATION POINT
  Set NEXT_PUBLIC_ENQUIRY_ENDPOINT in .env.local to your backend's enquiry URL.
  It receives a POST with this JSON:
    { type: "enquiry" | "site_visit", name, phone: "+91XXXXXXXXXX",
      interestedIn, preferredDate: "YYYY-MM-DD" | null, message }
  It should validate the data again, save it, email the team (Nodemailer)
  and answer with a 2xx status only when the enquiry was saved.
*/
const ENDPOINT = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;

const INTERESTS = ["Residential Plot", "Commercial Plot", "Agricultural Land", "House / Villa", "Apartment"];

/** Returns the 10-digit Indian mobile number, or null if it isn't one. */
function indianMobile(input: string) {
  let digits = input.replace(/[\s()-]/g, "");
  if (digits.startsWith("+91")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

const empty = { name: "", phone: "", interestedIn: INTERESTS[0], preferredDate: "", message: "" };
type Values = typeof empty;
type Errors = Partial<Record<"name" | "phone" | "preferredDate", string>>;
type Kind = "enquiry" | "site_visit";

function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function EnquiryForm() {
  const root = useRef<HTMLElement>(null);
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState<Kind | null>(null);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [minDate, setMinDate] = useState("");

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-head]", {
          yPercent: 110,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 80%", end: "top 30%", scrub: 0.8 },
        });
        gsap.from("[data-card]", {
          y: 140,
          rotateX: 14,
          scale: 0.92,
          transformPerspective: 1200,
          ease: "none",
          clearProps: "transform",
          scrollTrigger: { trigger: "[data-card]", start: "top 100%", end: "top 55%", scrub: 0.8 },
        });
        gsap.from("[data-field]", {
          x: 40,
          opacity: 0,
          stagger: 0.09,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-card]", start: "top 70%" },
        });
      });
    },
    { scope: root },
  );

  const change = (key: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
    setResult(null);
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    const form = e.currentTarget;
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const type: Kind = submitter?.value === "site_visit" ? "site_visit" : "enquiry";

    const mobile = indianMobile(values.phone);
    const found: Errors = {};
    if (!values.name.trim()) found.name = "Please enter your name.";
    if (!values.phone.trim()) found.phone = "Please enter your mobile number.";
    else if (!mobile) found.phone = "Enter a valid 10-digit Indian mobile number.";
    if (values.preferredDate && values.preferredDate < today()) found.preferredDate = "Choose today or a later date.";

    setErrors(found);
    setResult(null);
    const first = Object.keys(found)[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLInputElement).focus();
      return;
    }

    if (!ENDPOINT) {
      setResult({ ok: false, text: "Online enquiries aren’t connected yet, so this was not sent. Please call or WhatsApp us." });
      return;
    }

    setSending(type);
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name: values.name.trim(),
          phone: `+91${mobile}`,
          interestedIn: values.interestedIn,
          preferredDate: values.preferredDate || null,
          message: values.message.trim(),
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error(String(response.status));
      setValues(empty);
      setResult({ ok: true, text: "Thank you for contacting us! Our team will get in touch with you shortly." });
    } catch {
      setResult({ ok: false, text: "We couldn’t send your enquiry. Your details are still here, so please try again or call us." });
    } finally {
      setSending(null);
    }
  }

  const label = "block text-xs font-semibold uppercase tracking-[0.18em] text-muted";
  const field = (bad?: string) =>
    `mt-2 w-full rounded-xl border bg-white px-4 py-3.5 text-foreground transition-shadow focus:outline-2 focus:outline-offset-2 focus:outline-royal-blue focus:shadow-[0_10px_30px_rgba(0,59,145,.12)] ${bad ? "border-red-600" : "border-border"}`;
  const a11y = (key: keyof Errors) => ({
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `${key}-error` : undefined,
  });
  const error = (key: keyof Errors) =>
    errors[key] && (
      <p id={`${key}-error`} role="alert" className="mt-2 text-sm text-red-700">{errors[key]}</p>
    );

  return (
    <section ref={root} id="enquiry" className="px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28">
          <h2 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-navy sm:text-6xl">
            {"Let’s Find Your Perfect Property".split(" ").map((word, i) => (
              <span key={i}>
                <span className="inline-block overflow-hidden pb-1 align-bottom">
                  <span data-head className="inline-block">{word}</span>
                </span>{" "}
              </span>
            ))}
          </h2>
          <p className="mt-6 max-w-md text-lg leading-8 text-muted">
            Have a question or interested in exploring one of our properties? Get in touch with our team, and we’ll help you take the next step.
          </p>
          <div className="mt-8 h-1 w-24 rounded bg-gold" />
        </div>

        <form
          data-card
          noValidate
          onSubmit={submit}
          className="space-y-6 rounded-[28px] border border-border bg-white p-5 shadow-[0_40px_90px_rgba(7,21,47,.12)] sm:p-10"
        >
          <div data-field>
            <label htmlFor="name" className={label}>Name *</label>
            <input id="name" name="name" autoComplete="name" required placeholder="Your name" value={values.name} onChange={change("name")} className={field(errors.name)} {...a11y("name")} />
            {error("name")}
          </div>

          <div data-field>
            <label htmlFor="phone" className={label}>Phone *</label>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="+91" value={values.phone} onChange={change("phone")} className={field(errors.phone)} {...a11y("phone")} />
            {error("phone")}
          </div>

          <div data-field>
            <label htmlFor="interestedIn" className={label}>Interested in</label>
            <select id="interestedIn" name="interestedIn" value={values.interestedIn} onChange={change("interestedIn")} className={field()}>
              {INTERESTS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>

          <div data-field>
            <label htmlFor="preferredDate" className={label}>Preferred visit date</label>
            {/* The browser shows its own date format and calendar */}
            <input id="preferredDate" name="preferredDate" type="date" min={minDate} onFocus={() => setMinDate(today())} value={values.preferredDate} onChange={change("preferredDate")} className={field(errors.preferredDate)} {...a11y("preferredDate")} />
            {error("preferredDate")}
          </div>

          <div data-field>
            <label htmlFor="message" className={label}>Message</label>
            <textarea id="message" name="message" rows={4} maxLength={2000} placeholder="Tell us your budget and plot size." value={values.message} onChange={change("message")} className={field()} />
          </div>

          {/* right padding on small screens keeps the floating buttons clear */}
          <div data-field className="grid grid-cols-2 gap-3 pr-8 sm:pr-14 xl:pr-0">
            <button type="submit" value="enquiry" disabled={sending !== null} className="min-h-[52px] rounded-xl bg-navy px-3 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-royal-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60 sm:text-base">
              {sending === "enquiry" ? "Sending…" : "Enquire Now"}
            </button>
            <button type="submit" value="site_visit" disabled={sending !== null} className="min-h-[52px] rounded-xl border-[1.5px] border-navy px-3 py-3 text-sm font-bold text-navy transition-all hover:-translate-y-0.5 hover:bg-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60 sm:text-base">
              {sending === "site_visit" ? "Sending…" : "Book a Site Visit"}
            </button>
          </div>

          <div aria-live="polite">
            {result && (
              <p className={`rounded-xl border px-4 py-3 ${result.ok ? "border-green-700 bg-green-50 text-green-900" : "border-red-600 bg-red-50 text-red-800"}`}>
                {result.text}
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
