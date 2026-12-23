import type { Metadata } from "next";

const materialSymbols = "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap";

export const metadata: Metadata = {
  title: "Waitlist | LeadsLemonade",
  description: "Join the LeadsLemonade waitlist to get notified when we launch.",
  robots: { index: false, follow: true },
};

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href={materialSymbols} precedence="default" />
      {children}
    </>
  );
}
