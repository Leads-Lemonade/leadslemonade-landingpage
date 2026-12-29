import type { Metadata } from "next";

const materialSymbols = "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=arrow_forward,check_circle,copyright,gavel,image,mail,payments,person,schedule,search,shield,terminal,verified_user&display=block";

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
