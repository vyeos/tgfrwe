import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { me } from "@/data/site";
import "./reel.css";

const ui = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ui" });
const title_ = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-title" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const title = "Reel, a video player that can cut";
const description = "Reel is a free, open video player for Windows, macOS and Linux. Mark a start and an end and save the clip. Plays 1080p in 142 MB of memory. 6.2 MB to download.";

export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title,
  description,
  alternates: { canonical: "/projects/reel" },
  openGraph: { title, description, url: "/projects/reel", siteName: "Reel", type: "website", images: [{ url: "/projects/reel/share.jpg", width: 1200, height: 630, alt: "Reel’s page: a mountain lake at dawn under a golden sky, with the player’s controls along the bottom" }] },
  twitter: { card: "summary_large_image", creator: "@vye_os" },
};

export const viewport: Viewport = { themeColor: "#07080c", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${title_.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
