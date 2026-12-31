import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Open_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { me } from "@/data/site";
import "./hull.css";

// Where Segoe UI Variable, the font of Windows 11 and of Hull, is missing.
const ui = Open_Sans({ subsets: ["latin"], variable: "--font-ui" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const title = "Hull, a new shell for Windows 11";
const description = "Hull replaces the Windows 11 taskbar and Start with a dock, a top bar, one search box, a control centre and ten looks. Free, open source, 4.6 MB to download.";

export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title,
  description,
  alternates: { canonical: "/projects/hull" },
  openGraph: { title, description, url: "/projects/hull", siteName: "Hull", type: "website", images: [{ url: "/projects/hull/share.jpg", width: 1200, height: 630, alt: "Hull’s dock, top bar and notifications over a desktop with the Milky Way" }] },
  twitter: { card: "summary_large_image", creator: "@vye_os" },
};

export const viewport: Viewport = { themeColor: "#0e1014", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${mono.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
