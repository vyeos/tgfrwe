import { Onest } from "next/font/google";
import { GeistPixelSquare } from "geist/font/pixel";
import { Analytics } from "@vercel/analytics/next";
import { themeScript } from "@/lib/theme-script";
import "@/app/(home)/globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

/** The document around the pixel pages and the 404 page. The app pages bring their own. */
export function Document({ children }: { children: React.ReactNode }) {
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
