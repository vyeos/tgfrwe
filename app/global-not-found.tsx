import type { Metadata } from "next";
import { Document } from "@/components/Document";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Document>
    <main className="column grid min-h-svh content-center justify-items-start gap-5">
      <svg width="96" height="128" viewBox="0 0 12 16" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="#f6c177" d="M5 0h2v1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3V9H2V8H1V7H0V5h1V4h1V3h1V2h1V1h1z" />
        <path fill="#eb6f92" d="M5 12h2v1h1v1h-4v-1h1zM5 14h1v1h1v1H6v-1H5z" />
      </svg>
      <h1 className="font-pixel text-4xl">This kite got away</h1>
      <p>There&apos;s no page at this address.</p>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="btn">Back to the riverfront</a>
    </main>
    </Document>
  );
}
