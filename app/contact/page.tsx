import type { Metadata } from "next";
import Contact from "@/components/sections/contact";
import CallFaq from "@/components/sections/call-faq";

export const metadata: Metadata = {
  title: "Contact — book a call | Intel AI",
  description:
    "Book a short call or email Hassan Mohamed (Intel AI) directly about AI security engineering roles or systems.",
};

export default function ContactPage() {
  return (
    <>
      <Contact />
      <CallFaq />
    </>
  );
}
