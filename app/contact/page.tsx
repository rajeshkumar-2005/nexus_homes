import type { Metadata } from "next";
import ContactHero from "./ContactHero";
import ContactInfo from "./ContactInfo";
import EnquiryForm from "./EnquiryForm";
import ContactFooter from "./ContactFooter";
import { site } from "../site.config";

export const metadata: Metadata = {
  title: `Contact Us | ${site.name}`,
  description: "Send a property enquiry or book a site visit.",
};

export default function ContactPage() {
  return (
    <>
      <main className="overflow-x-clip bg-background">
        <ContactHero />
        <ContactInfo />
        <EnquiryForm />
      </main>
      <ContactFooter />
    </>
  );
}
