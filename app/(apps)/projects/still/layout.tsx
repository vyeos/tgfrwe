import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { me } from "@/data/site";
import "./still.css";

const ui = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-ui" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const title = "Still, a small and fast image viewer";
const description = "Still is a free, open image viewer for Windows, macOS and Linux. Opens HEIC, AVIF, WebP and more, rotates and crops, and holds a 50-megapixel photo in 58 MB of memory.";

export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title,
  description,
  alternates: { canonical: "/projects/still" },
  openGraph: { title, description, url: "/projects/still", siteName: "Still", type: "website", images: [{ url: "/projects/still/share.jpg", width: 1200, height: 630, alt: "Still showing a photo of a kingfisher" }] },
  twitter: { card: "summary_large_image", creator: "@vye_os" },
};

export const viewport: Viewport = { themeColor: "#e9ebec", colorScheme: "light" };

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
