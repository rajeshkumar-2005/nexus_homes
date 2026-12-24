import type { Metadata } from "next";
import { Space_Grotesk, Manrope } from "next/font/google";
import FloatingButtons from "./components/FloatingButtons";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Properties | Organization Name",
  description: "Verified residential, commercial and agricultural plots in Madurai.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable}`}>
      <body className="bg-background font-body text-foreground antialiased">
        {children}
        <FloatingButtons />
      </body>
    </html>
  );
}


