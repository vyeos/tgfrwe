import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, JetBrains_Mono, Literata } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { me } from "@/data/site";
import "./leaf.css";

const read = Literata({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-read" });
const ui = Barlow_Semi_Condensed({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-ui" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const title = "Leaf, a calm and fast PDF reader";
const description = "Leaf is a free PDF reader for Windows, macOS and Linux. Tabs, find, outline, dark and sepia pages, and an area copied as a sharp image. 9.0 MB to download.";

export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title,
  description,
  alternates: { canonical: "/projects/leaf" },
  openGraph: { title, description, url: "/projects/leaf", siteName: "Leaf", type: "website", images: [{ url: "/projects/leaf/share.jpg", width: 1200, height: 630, alt: "Leaf with a booklet open as a two-page spread" }] },
  twitter: { card: "summary_large_image", creator: "@vye_os" },
};

export const viewport: Viewport = { themeColor: "#141417", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${read.variable} ${ui.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
