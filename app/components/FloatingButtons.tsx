"use client";

import { useState } from "react";
import { site } from "../site.config";
import { ChatIcon, WhatsAppIcon } from "./Icons";

const css = `
@keyframes float-btn { 0%,100% { translate:0 0 } 50% { translate:0 -6px } }
.float-btn { animation:float-btn 4s ease-in-out infinite }
@media(prefers-reduced-motion:reduce) { .float-btn { animation:none } }
`;

const button =
  "float-btn flex h-12 w-12 items-center justify-center rounded-full shadow-[0_12px_30px_rgba(7,21,47,.3)] transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:h-14 sm:w-14";

export default function FloatingButtons() {
  const [note, setNote] = useState(false);

  // Your existing chatbot listens for "open-chatbot" and calls event.preventDefault()
  const openChat = () => {
    const unhandled = window.dispatchEvent(new CustomEvent("open-chatbot", { cancelable: true }));
    if (unhandled) {
      setNote(true);
      window.setTimeout(() => setNote(false), 4000);
    }
  };

  return (
    <div className="fixed bottom-4 right-3 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <style>{css}</style>

      {note && (
        <p role="status" className="max-w-[220px] rounded-2xl bg-white px-4 py-3 text-sm text-navy shadow-xl">
          Chat isn’t available yet. Please message us on WhatsApp.
        </p>
      )}

      <a
        href={`https://wa.me/${site.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        className={`${button} bg-[#0B7A3E] text-white`}
      >
        <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
      </a>

      <button
        type="button"
        onClick={openChat}
        aria-label="Open chat assistant"
        className={`${button} border border-gold bg-navy text-gold`}
        style={{ animationDelay: "-2s" }}
      >
        <ChatIcon className="h-6 w-6" />
      </button>
    </div>
  );
}
