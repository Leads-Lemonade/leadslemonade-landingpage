import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | LeadsLemonade",
  description: "Contact the LeadsLemonade team for help or questions.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
