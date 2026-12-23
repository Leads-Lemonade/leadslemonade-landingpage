import type { Metadata } from "next";
import { Instrument_Sans, DM_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getSiteUrl, getSiteImageUrl } from "@/lib/site";
import { getSeoSettingsSafe } from "@/lib/api/blog";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-instrument-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono", display: "swap" });

// ponytail: each route layout that draws icons links Material Symbols itself (URL repeated in six files).
// A new icon route needs the same <link>; move it to a shared component or route group to dedupe.

const fallbackTitle = "LeadsLemonade | Verified B2B emails, pay per reveal";
const fallbackDescription = "B2B lead finder for outbound sellers. Only pay for verified emails. Credits never expire. $5 for 100 credits.";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSeoSettingsSafe();
  const title = settings?.defaultTitle || fallbackTitle;
  const description = settings?.defaultDescription || fallbackDescription;
  const image = settings?.defaultSocialImage || getSiteImageUrl();
  return {
  metadataBase: getSiteUrl(),
  title,
  description,
  openGraph: {
    title,
    description,
    type: "website",
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: "LeadsLemonade",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [image],
  },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
    >
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}