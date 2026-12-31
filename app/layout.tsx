import type { Metadata } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";

import Footer from "./components/Footer";
import FloatingButtons from "./components/FloatingButtons";
import Chatbot from "./components/chatbot/Chatbot";
import { site } from "./site.config";

import "./globals.css";
import "./components/chatbot/chatbot.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${manrope.variable}`}
    >
      <body className="bg-background font-body text-foreground antialiased">
        {children}

        <Footer />

        <FloatingButtons />

        <Chatbot
          companyName="Nexus Assistant"
          actionLinks={{
            "view-properties": "/properties",
            enquiry: "/contact",
            "site-visit": "/contact",
            whatsapp: `https://wa.me/${site.whatsapp}`,
            call: site.phoneHref,
          }}
        />
      </body>
    </html>
  );
}