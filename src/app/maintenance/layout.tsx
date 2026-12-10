import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Waitlist | LeadsLemonade",
  description: "Join the LeadsLemonade waitlist to get notified when we launch.",
  robots: { index: false, follow: true },
};

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
