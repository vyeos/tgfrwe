import type { Metadata, Viewport } from "next";
import { Document } from "@/components/Document";
import { me } from "@/data/site";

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
  return <Document>{children}</Document>;
}
