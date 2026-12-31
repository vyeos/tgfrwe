import type { MetadataRoute } from "next";
import { desktopApps, me } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", "/projects/hull", ...desktopApps.map((a) => a.url)].map((path) => ({ url: me.url + path }));
}
