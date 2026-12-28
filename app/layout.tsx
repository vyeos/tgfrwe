import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { GeistPixelSquare } from "geist/font/pixel";
import { Analytics } from "@vercel/analytics/next";
import { me } from "@/data/site";
import { themeScript } from "@/lib/theme-script";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  metadataBase: new URL(me.url),
  title: { default: `${me.name} (${me.handle}), developer in Ahmedabad`, template: `%s | ${me.name}` },
  description: me.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: me.name, title: me.name, description: me.description },
  twitter: { card: "summary_large_image", creator: "@vye_os" },
};

export const viewport: Viewport = {
  themeColor: "#232136",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="night" data-scroll-behavior="smooth" suppressHydrationWarning className={`${onest.variable} ${GeistPixelSquare.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
